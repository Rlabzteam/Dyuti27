<?php
/**
 * DYUTI 2027 Admin Portal - Secure Excel (.xlsx) Export (export.php)
 * Strictly requires active administrator session.
 *
 * STRICT RULES:
 * 1. ONLY individuals who have successfully paid are exported.
 * 2. ZERO duplicate entries allowed (each person appears exactly once).
 * 3. Blank or ghost entries are completely excluded.
 * 4. Exports ALL fields in native Microsoft Excel (.xlsx) format (with CSV UTF-8 BOM fallback).
 * 5. Sanitized against XML control chars and CSV / Formula Injection (CWE-1236).
 *
 * 100% compatible with PHP 5.6, 7.x, and 8.x
 */

// Prevent all output buffering and error leaks
ini_set('display_errors', 0);
error_reporting(0);

// Secure Session Initialization
if (session_status() === PHP_SESSION_NONE) {
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443);
    if (PHP_VERSION_ID >= 70300) {
        session_start(array(
            'cookie_lifetime' => 0,
            'cookie_path'     => '/',
            'cookie_domain'   => '',
            'cookie_secure'   => $secure,
            'cookie_httponly' => true,
            'cookie_samesite' => 'Strict'
        ));
    } else {
        ini_set('session.cookie_httponly', 1);
        if ($secure) ini_set('session.cookie_secure', 1);
        session_start();
    }
}

// Security Check: Must be authenticated
if (empty($_SESSION['dyuti_admin_logged_in']) || $_SESSION['dyuti_admin_logged_in'] !== true) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    die("Access Denied: You must be logged in as an administrator to export data.");
}

// Verify CSRF token if provided
if (!empty($_GET['csrf'])) {
    if (empty($_SESSION['dyuti_admin_csrf']) || !hash_equals($_SESSION['dyuti_admin_csrf'], $_GET['csrf'])) {
        http_response_code(403);
        die("Security validation failed (CSRF token mismatch).");
    }
}

require_once __DIR__ . '/../api/db_config.php';
$pdo = getDbConnection();

if (!$pdo) {
    http_response_code(500);
    die("Database connection failed. Unable to generate export.");
}

// Parse optional search and category filters
$search   = isset($_GET['search']) ? trim($_GET['search']) : '';
$category = isset($_GET['category']) ? trim($_GET['category']) : '';
$partType = isset($_GET['participation_type']) ? trim($_GET['participation_type']) : '';

$whereClauses = array();
$params = array();

// STRICT RULE 1: Only successfully paid / confirmed delegates are eligible for export
$whereClauses[] = "LOWER(payment_status) IN ('success', 'paid', 'captured', 'confirmed')";
$whereClauses[] = "full_name IS NOT NULL AND TRIM(full_name) != ''";
$whereClauses[] = "email IS NOT NULL AND TRIM(email) != ''";

if ($search !== '') {
    $whereClauses[] = "(
        registration_id LIKE :s_reg 
        OR full_name LIKE :s_name 
        OR email LIKE :s_email 
        OR phone LIKE :s_phone 
        OR organization LIKE :s_org 
        OR transaction_ref LIKE :s_txn
        OR payment_order_id LIKE :s_order
    )";
    $likeSearch = '%' . $search . '%';
    $params[':s_reg']   = $likeSearch;
    $params[':s_name']  = $likeSearch;
    $params[':s_email'] = $likeSearch;
    $params[':s_phone'] = $likeSearch;
    $params[':s_org']   = $likeSearch;
    $params[':s_txn']   = $likeSearch;
    $params[':s_order'] = $likeSearch;
}

if ($category !== '' && $category !== 'all') {
    $whereClauses[] = "registration_category = :cat";
    $params[':cat'] = $category;
}

if ($partType !== '' && $partType !== 'all') {
    $whereClauses[] = "participation_type = :part";
    $params[':part'] = $partType;
}

// Order by ID DESC so the newest verified record for each individual is processed first
$sql = "SELECT * FROM registrations WHERE " . implode(' AND ', $whereClauses) . " ORDER BY id DESC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

// Sanitize cell values against CSV / Excel Formula Injection (CWE-1236)
function sanitizeCsvValue($val) {
    if ($val === null) return '';
    $str = (string)$val;
    if (strlen($str) > 0 && in_array($str[0], array('=', '+', '-', '@', "\t", "\r"))) {
        return "'" . $str;
    }
    return $str;
}

function rowVal($row, $key, $default = '') {
    return (is_array($row) && isset($row[$key]) && $row[$key] !== null) ? (string)$row[$key] : $default;
}

// Collect deduplicated confirmed paid delegates with ALL fields
$headers = array(
    'Sl. No.',
    'DB Record ID',
    'Registration ID',
    'Payment Status',
    'Raw Payment Status',
    'Amount Paid',
    'Currency',
    'Payment Mode',
    'Transaction Reference',
    'Gateway Order ID',
    'Razorpay Payment ID',
    'Razorpay Order ID',
    'Razorpay Signature',
    'Email Notification Sent',
    'Registration Category',
    'Purpose of Participation',
    'Title',
    'Full Name',
    'Designation',
    'Gender',
    'Organization',
    'Discipline',
    'Postal Address',
    'Pincode',
    'Mobile Phone',
    'Email Address',
    'Food Preference',
    'Dietary Details',
    'Accommodation Required',
    'Accommodation Notes',
    'Presenting Paper',
    'CMT Paper ID',
    'Paper Title',
    'Sub-theme Track',
    'Stall Participant',
    'Stall Name',
    'Stall Members Count',
    'IP Address',
    'User Agent',
    'Gateway Response',
    'Registered Date & Time',
    'Last Updated'
);

$exportRows = array();
$serialNo = 0;
$seenEmails = array();
$seenPhones = array();

while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    // 1. Strict Payment Status Check
    $pStatus = strtolower(trim(rowVal($row, 'payment_status', '')));
    if (!in_array($pStatus, array('success', 'paid', 'captured', 'confirmed'))) {
        continue;
    }

    // 2. Strict Data Integrity Check: Ignore blank/ghost records
    $name = trim(rowVal($row, 'full_name', ''));
    $email = strtolower(trim(rowVal($row, 'email', '')));
    if ($name === '' || $email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        continue;
    }

    // 3. Strict Deduplication Check: Prevent duplicate entries for the same individual
    if (isset($seenEmails[$email])) {
        continue;
    }

    $phoneRaw = rowVal($row, 'phone', '');
    $phoneDigits = preg_replace('/\D/', '', $phoneRaw);
    $phoneLast10 = strlen($phoneDigits) >= 10 ? substr($phoneDigits, -10) : '';
    if (!empty($phoneLast10) && isset($seenPhones[$phoneLast10])) {
        continue;
    }

    $seenEmails[$email] = true;
    if (!empty($phoneLast10)) {
        $seenPhones[$phoneLast10] = true;
    }

    $serialNo++;

    $exportRows[] = array(
        $serialNo,
        (int)rowVal($row, 'id', 0),
        rowVal($row, 'registration_id', ''),
        'CONFIRMED (PAID)',
        strtoupper(rowVal($row, 'payment_status', '')),
        (float)rowVal($row, 'fee_amount', 0),
        rowVal($row, 'currency', 'INR'),
        strtoupper(rowVal($row, 'payment_mode', '')),
        rowVal($row, 'transaction_ref', ''),
        rowVal($row, 'payment_order_id', ''),
        rowVal($row, 'razorpay_payment_id', ''),
        rowVal($row, 'razorpay_order_id', ''),
        rowVal($row, 'razorpay_signature', ''),
        (!empty($row['email_sent']) ? 'Yes' : 'No'),
        rowVal($row, 'registration_category', ''),
        rowVal($row, 'participation_type', 'regular'),
        rowVal($row, 'title', ''),
        rowVal($row, 'full_name', ''),
        rowVal($row, 'designation', ''),
        rowVal($row, 'gender', ''),
        rowVal($row, 'organization', ''),
        rowVal($row, 'discipline', ''),
        rowVal($row, 'address', ''),
        rowVal($row, 'pincode', ''),
        $phoneRaw,
        rowVal($row, 'email', ''),
        rowVal($row, 'food_preference', ''),
        rowVal($row, 'food_details', ''),
        rowVal($row, 'require_accommodation', ''),
        rowVal($row, 'accommodation_notes', ''),
        rowVal($row, 'is_presenting_paper', ''),
        rowVal($row, 'cmt_paper_id', ''),
        rowVal($row, 'paper_title', ''),
        rowVal($row, 'paper_theme', ''),
        rowVal($row, 'is_stall_participant', ''),
        rowVal($row, 'stall_name', ''),
        rowVal($row, 'stall_members_count', ''),
        rowVal($row, 'ip_address', ''),
        rowVal($row, 'user_agent', ''),
        rowVal($row, 'gateway_response', ''),
        rowVal($row, 'created_at', ''),
        rowVal($row, 'updated_at', '')
    );
}

// Helper: Convert 0-based column index to Excel column letters (A, B, ..., Z, AA, ...)
function xlsxColLetter($index) {
    $letter = '';
    $i = (int)$index;
    while ($i >= 0) {
        $letter = chr(65 + ($i % 26)) . $letter;
        $i = (int)floor($i / 26) - 1;
    }
    return $letter;
}

// Helper: Sanitize string for OOXML 1.0 inlineStr
function xlsxCleanText($val) {
    $str = (string)$val;
    // Strip control chars disallowed in XML 1.0 except tab, LF, CR
    $cleaned = @preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $str);
    if ($cleaned === null) {
        $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $str);
    }
    $flags = defined('ENT_XML1') ? (ENT_XML1 | ENT_QUOTES) : ENT_QUOTES;
    return htmlspecialchars($cleaned, $flags, 'UTF-8');
}

// Build native .xlsx using PHP ZipArchive (zero external dependencies)
function buildXlsxBinary($headers, $rows) {
    if (!class_exists('ZipArchive')) {
        return false;
    }

    $tmpDir = @sys_get_temp_dir();
    $tmpFile = ($tmpDir && @is_writable($tmpDir)) ? @tempnam($tmpDir, 'dyuti_xlsx_') : false;
    if ($tmpFile === false) {
        $tmpFile = @tempnam(__DIR__, 'dyuti_xlsx_');
    }
    if ($tmpFile === false) {
        return false;
    }

    $zip = new ZipArchive();
    if ($zip->open($tmpFile, ZipArchive::OVERWRITE | ZipArchive::CREATE) !== true) {
        @unlink($tmpFile);
        return false;
    }

    $colCount = count($headers);
    $lastCol = xlsxColLetter($colCount - 1);
    $totalRows = count($rows) + 1;

    $contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        . '<Default Extension="xml" ContentType="application/xml"/>'
        . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        . '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        . '</Types>';

    $relsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        . '</Relationships>';

    $workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        . 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        . '<sheets><sheet name="Paid Delegates" sheetId="1" r:id="rId1"/></sheets>'
        . '</workbook>';

    $workbookRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
        . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        . '</Relationships>';

    // Styles: 0 = Default text, 1 = Header (Navy #071A33 + White Bold), 2 = Currency/Decimal (0.00), 3 = Integer
    $stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        . '<fonts count="2">'
        . '<font><sz val="11"/><name val="Calibri"/></font>'
        . '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
        . '</fonts>'
        . '<fills count="3">'
        . '<fill><patternFill patternType="none"/></fill>'
        . '<fill><patternFill patternType="gray125"/></fill>'
        . '<fill><patternFill patternType="solid"><fgColor rgb="FF071A33"/></patternFill></fill>'
        . '</fills>'
        . '<borders count="2">'
        . '<border><left/><right/><top/><bottom/><diagonal/></border>'
        . '<border>'
        . '<left style="thin"><color rgb="FFD1D5DB"/></left>'
        . '<right style="thin"><color rgb="FFD1D5DB"/></right>'
        . '<top style="thin"><color rgb="FFD1D5DB"/></top>'
        . '<bottom style="thin"><color rgb="FFD1D5DB"/></bottom>'
        . '<diagonal/>'
        . '</border>'
        . '</borders>'
        . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        . '<cellXfs count="4">'
        . '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>'
        . '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>'
        . '<xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'
        . '<xf numFmtId="1" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'
        . '</cellXfs>'
        . '</styleSheet>';

    // Compute clean column widths based on header length & content sample
    $colWidths = array();
    for ($c = 0; $c < $colCount; $c++) {
        $w = strlen($headers[$c]) + 4;
        $colWidths[$c] = max(12, min(42, $w));
    }
    foreach ($rows as $r) {
        for ($c = 0; $c < $colCount; $c++) {
            $len = strlen((string)$r[$c]) + 3;
            if ($len > $colWidths[$c]) {
                $colWidths[$c] = min(45, $len);
            }
        }
    }

    $colsXml = '<cols>';
    for ($c = 0; $c < $colCount; $c++) {
        $colNum = $c + 1;
        $colsXml .= '<col min="' . $colNum . '" max="' . $colNum . '" width="' . $colWidths[$c] . '" customWidth="1"/>';
    }
    $colsXml .= '</cols>';

    // Build sheet rows
    $sheetDataXml = '<sheetData>';
    // Row 1: Headers
    $sheetDataXml .= '<row r="1" ht="24" customHeight="1">';
    for ($c = 0; $c < $colCount; $c++) {
        $ref = xlsxColLetter($c) . '1';
        $sheetDataXml .= '<c r="' . $ref . '" s="1" t="inlineStr"><is><t>' . xlsxCleanText($headers[$c]) . '</t></is></c>';
    }
    $sheetDataXml .= '</row>';

    // Data rows
    $rNum = 2;
    foreach ($rows as $r) {
        $sheetDataXml .= '<row r="' . $rNum . '">';
        for ($c = 0; $c < $colCount; $c++) {
            $ref = xlsxColLetter($c) . $rNum;
            $val = $r[$c];
            if ($c === 5) {
                // Fee amount (decimal)
                $sheetDataXml .= '<c r="' . $ref . '" s="2" t="n"><v>' . number_format((float)$val, 2, '.', '') . '</v></c>';
            } elseif ($c === 0 || $c === 1) {
                // Sl. No. & DB ID (integer)
                $sheetDataXml .= '<c r="' . $ref . '" s="3" t="n"><v>' . (int)$val . '</v></c>';
            } else {
                $sheetDataXml .= '<c r="' . $ref . '" s="0" t="inlineStr"><is><t xml:space="preserve">' . xlsxCleanText($val) . '</t></is></c>';
            }
        }
        $sheetDataXml .= '</row>';
        $rNum++;
    }
    $sheetDataXml .= '</sheetData>';

    $sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        . '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
        . $colsXml
        . $sheetDataXml
        . '<autoFilter ref="A1:' . $lastCol . $totalRows . '"/>'
        . '</worksheet>';

    $zip->addFromString('[Content_Types].xml', $contentTypesXml);
    $zip->addFromString('_rels/.rels', $relsXml);
    $zip->addFromString('xl/workbook.xml', $workbookXml);
    $zip->addFromString('xl/_rels/workbook.xml.rels', $workbookRelsXml);
    $zip->addFromString('xl/styles.xml', $stylesXml);
    $zip->addFromString('xl/worksheets/sheet1.xml', $sheetXml);
    $zip->close();

    $binary = @file_get_contents($tmpFile);
    @unlink($tmpFile);
    return $binary;
}

while (ob_get_level() > 0) {
    @ob_end_clean();
}

$timestamp = date('Y-m-d_His');
$xlsxBinary = buildXlsxBinary($headers, $exportRows);

if ($xlsxBinary !== false && strlen($xlsxBinary) > 0) {
    $filename = 'DYUTI_2027_Confirmed_Paid_Delegates_' . $timestamp . '.xlsx';
    header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Content-Length: ' . strlen($xlsxBinary));
    header('Cache-Control: max-age=0, no-cache, no-store, must-revalidate');
    header('Pragma: no-cache');
    header('Expires: 0');
    echo $xlsxBinary;
    exit;
}

// Graceful fallback: UTF-8 BOM CSV if ZipArchive is unavailable
$csvFilename = 'DYUTI_2027_Confirmed_Paid_Delegates_' . $timestamp . '.csv';
header('Content-Type: text/csv; charset=UTF-8');
header('Content-Disposition: attachment; filename="' . $csvFilename . '"');
header('Cache-Control: max-age=0, no-cache, no-store, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');

$output = fopen('php://output', 'w');
fprintf($output, chr(0xEF) . chr(0xBB) . chr(0xBF));
fputcsv($output, $headers);
foreach ($exportRows as $r) {
    $safeRow = array();
    foreach ($r as $idx => $cellVal) {
        if ($idx === 0 || $idx === 1) {
            $safeRow[] = (int)$cellVal;
        } elseif ($idx === 5) {
            $safeRow[] = number_format((float)$cellVal, 2, '.', '');
        } else {
            $safeRow[] = sanitizeCsvValue($cellVal);
        }
    }
    fputcsv($output, $safeRow);
}
fclose($output);
exit;
