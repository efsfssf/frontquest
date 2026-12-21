<?php
declare(strict_types=1);
ini_set('display_errors','0');
date_default_timezone_set('Europe/Volgograd');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self' blob:; worker-src blob:; base-uri 'none'; frame-ancestors 'none'; form-action 'self' https://chatgpt.com");
function send($data,int $status=200): never{
 http_response_code($status);
 header('Content-Type: application/json; charset=utf-8');
 if($status!==204)echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
 exit;
}
function fail(string $message,int $status=400): never {send(['error'=>$message],$status);}
function keygen():string{return bin2hex(random_bytes(32));}
function fingerprint(string $s):string{return hash('sha256',$s);}
function input():array{
 $d=json_decode(file_get_contents('php://input'),true,32);
 if(!is_array($d))fail('Неверный JSON');
 return $d;
}
set_exception_handler(function(Throwable $e){error_log('FrontQuest: '.$e->getMessage());fail('Ошибка сервера. Проверь права записи рядом с public_html и журнал PHP.',500);});
$host=strtolower($_SERVER['HTTP_HOST']??'');
if(!preg_match('/^[a-z0-9.-]+(:[0-9]+)?$/D',$host))fail('Host');
$local=PHP_SAPI==='cli-server' && preg_match('/^(127\.0\.0\.1|localhost):\d+$/D',$host);
if(!$local && (empty($_SERVER['HTTPS'])||$_SERVER['HTTPS']==='off') && ($_SERVER['HTTP_X_FORWARDED_PROTO']??'')!=='https' && ($_SERVER['SERVER_PORT']??0)!=443)fail('Открой сайт через HTTPS.',403);
$base=($local?'http://':'https://').$host;
$resource=$base.'/mcp.php';
$meta=$base.'/.well-known/oauth-protected-resource';
if((int)($_SERVER['CONTENT_LENGTH']??0)>3000000)fail('Слишком большой запрос',413);
$origin=$_SERVER['HTTP_ORIGIN']??'';
// The OAuth consent page is a browser navigation from the client.
$isConsentPage = ($_SERVER['REQUEST_METHOD']??'')==='GET'
 && ($_SERVER['SCRIPT_NAME']??'')==='/oauth.php'
 && ($_GET['route']??'')==='authorize';
if(!$isConsentPage && $origin!==''&&!in_array($origin,[$base,'https://chatgpt.com'],true))fail('Origin',403);
if($isConsentPage){
 // Preserve a same-origin form POST's Origin without leaking the OAuth query.
 header('Referrer-Policy: strict-origin');
}
umask(0077);
$dir=dirname(__DIR__).'/frontquest-private';
if(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir))fail('Создай доступную для PHP папку frontquest-private рядом с public_html.',500);
$lock=fopen($dir.'/lock','c');
if(!$lock||!flock($lock,LOCK_EX))fail('Запись занята',503);
$file=$dir.'/data.json';
$db=is_file($file)?json_decode(file_get_contents($file),true,48,JSON_THROW_ON_ERROR):['rev'=>0,'s'=>[],'notes'=>[],'tasks'=>[],'tries'=>[]];
if(isset($db['site'])&&$db['site']!==$base)fail('Используй домен первоначальной установки',403);
function save():void{
 global $file,$db;
 $tmp=$file.'.'.bin2hex(random_bytes(6));
 $data=json_encode($db,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
 if(file_put_contents($tmp,$data)!==strlen($data)||!rename($tmp,$file))fail('Не удалось сохранить данные',500);
}
function sessionStart():void{
 global $local;
 global $dir;
 if(!is_dir($dir."/sessions"))mkdir($dir."/sessions",0700);
 session_save_path($dir."/sessions");
 ini_set("session.gc_maxlifetime","604800");
 ini_set('session.use_strict_mode','1');
 session_name('fq_sid');
 session_set_cookie_params(['secure'=>!$local,'httponly'=>true,'samesite'=>'Lax','path'=>'/']);
 session_start();
 $_SESSION['csrf']??=keygen();
 if(($_SESSION['until']??0)<time())unset($_SESSION['owner']);
}
function checkCsrf($value):void{
 global $base,$origin;
 if(($origin && $origin!==$base)||!is_string($value)||!hash_equals($_SESSION['csrf'],$value))fail('Обнови страницу и войди снова.',403);
}
function checkPass($password,$setup=false):void{
 global $db,$dir;
 $db['tries']=array_values(array_filter($db['tries'],fn($t)=>$t>time()-300));
 if(count($db['tries'])>=12)fail('Повтори вход через 5 минут.',429);
 $ok=is_string($password)&&($setup?hash_equals(trim(file_get_contents($dir.'/START.txt')),$password):password_verify($password,$db['password']));
 if(!$ok){$db['tries'][]=time();save();fail('Неверный пароль или код установки.',403);}
 $db['tries']=[];
}
function responseData():array{
 global $db;
 return ['rev'=>$db['rev'],'s'=>(object)$db['s'],'notes'=>$db['notes'],'tasks'=>$db['tasks'],'today'=>date('Y-m-d'),'csrf'=>$_SESSION['csrf'],'mcp'=>isset($db['client']),'connected'=>($db['oauth']['expires']??0)>time()||($db['oauth']['refreshExp']??0)>time()];
}

