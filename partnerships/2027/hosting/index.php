<?php
declare(strict_types=1);
// Only this gateway belongs in public_html/isfd/2027/partnerships/.
// Every content file, archive, source and image stays outside public_html.
$root = dirname(__DIR__, 3);
$host = 'workspace.rawdrivers.org';
$https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
if (($_SERVER['HTTP_HOST'] ?? '') !== $host) { http_response_code(421); exit('Unknown host'); }
if (!$https) { header('Location: https://'.$host.'/isfd/2027/partnerships/', true, 302); exit; }
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow, noarchive');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: SAMEORIGIN');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'");
ini_set('session.use_strict_mode', '1');
session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
session_start();
$owner = ($_SESSION['owner'] ?? false) === true && time() - ($_SESSION['last'] ?? 0) < 28800;
if (!$owner) {
    http_response_code(401);
    echo '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ISFD Partnership Studio · Private</title><style>body{margin:0;background:#151718;color:#f4f3ef;font:18px/1.6 Arial,sans-serif}main{max-width:640px;margin:12vh auto;padding:24px}h1{font-size:clamp(38px,9vw,66px);line-height:1}a{display:inline-block;color:#151718;background:#f47f6e;padding:12px 20px;text-decoration:none}small{color:#aaa}</style><main><small>RAW DRIVERS / PRIVATE WORKSPACE</small><h1>ISFD<br>Partnership Studio</h1><p>Sign in to the existing RAW DRIVERS workspace, then return to this page.</p><p><a href="/">Open workspace sign-in</a></p><p><small>This studio is available only to the workspace owner. Shared project links do not grant access.</small></p></main></html>';
    exit;
}
$_SESSION['last'] = time();
session_write_close();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET' && ($_SERVER['REQUEST_METHOD'] ?? '') !== 'HEAD') { http_response_code(405); header('Allow: GET, HEAD'); exit; }
$store = dirname($root).'/isfd-partnership-studio';
$pointer = json_decode(@file_get_contents($store.'/current.json') ?: '', true);
$release = $pointer['release'] ?? '';
if (!is_string($release) || !preg_match('/\AISFD-STUDIO-[A-Za-z0-9-]+\z/', $release)) { http_response_code(503); exit('Studio release unavailable'); }
$base = $store.'/releases/'.$release;
$manifest = json_decode(@file_get_contents($base.'/manifest.json') ?: '', true);
$file = $_GET['file'] ?? 'studio.html';
if (!is_string($file) || !isset($manifest['files'][$file]) || strpos($file, "\0") !== false) { http_response_code(404); exit('File not found'); }
$real = realpath($base.'/'.$file);
$realBase = realpath($base);
if (!$real || !$realBase || !str_starts_with($real, $realBase.'/') || !is_file($real) || is_link($base.'/'.$file)) { http_response_code(404); exit('File not found'); }
$expected = $manifest['files'][$file];
if (filesize($real) !== $expected['bytes']) { http_response_code(503); exit('Release integrity check failed'); }
$ext = strtolower(pathinfo($real, PATHINFO_EXTENSION));
$types = ['html'=>'text/html; charset=utf-8','webp'=>'image/webp','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','png'=>'image/png','svg'=>'image/svg+xml','woff2'=>'font/woff2','pdf'=>'application/pdf','json'=>'application/json; charset=utf-8','csv'=>'text/csv; charset=utf-8','md'=>'text/plain; charset=utf-8','jsx'=>'text/plain; charset=utf-8','zip'=>'application/zip','pptx'=>'application/vnd.openxmlformats-officedocument.presentationml.presentation','docx'=>'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
header('Content-Type: '.($types[$ext] ?? 'application/octet-stream'));
header('Content-Length: '.(string)$expected['bytes']);
$attachment = isset($_GET['download']) || !in_array($ext, ['html','webp','jpg','jpeg','png','woff2','svg','pdf'], true);
if ($attachment) { header('Content-Disposition: attachment; filename="'.str_replace(['"',"\r","\n"], '', basename($file)).'"'); }
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') { readfile($real); }
