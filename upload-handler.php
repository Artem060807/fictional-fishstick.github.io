<?php
// Обработчик загрузки файлов для сервера
header('Content-Type: application/json');

// Папка для загрузок
$uploadDir = 'uploads/';
$response = [];

// Проверяем метод запроса
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    
    // Проверяем, загружен ли файл
    if (isset($_FILES['file'])) {
        $file = $_FILES['file'];
        
        // Проверяем ошибки
        if ($file['error'] === UPLOAD_ERR_OK) {
            
            // Проверяем тип файла
            $allowedTypes = [
                'image/jpeg',
                'image/png',
                'image/gif',
                'application/pdf',
                'application/zip',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ];
            
            if (!in_array($file['type'], $allowedTypes)) {
                $response['error'] = 'Недопустимый тип файла';
                echo json_encode($response);
                exit;
            }
            
            // Проверяем размер файла (максимум 10MB)
            $maxSize = 10 * 1024 * 1024; // 10MB в байтах
            if ($file['size'] > $maxSize) {
                $response['error'] = 'Файл слишком большой. Максимальный размер: 10MB';
                echo json_encode($response);
                exit;
            }
            
            // Создаем уникальное имя файла
            $fileName = uniqid() . '_' . preg_replace('/[^A-Za-z0-9\.]/', '_', $file['name']);
            $uploadPath = $uploadDir . $fileName;
            
            // Создаем папку для загрузок, если её нет
            if (!file_exists($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            
            // Перемещаем файл
            if (move_uploaded_file($file['tmp_name'], $uploadPath)) {
                $response['success'] = true;
                $response['message'] = 'Файл успешно загружен';
                $response['file'] = [
                    'name' => $file['name'],
                    'path' => $uploadPath,
                    'type' => $file['type'],
                    'size' => formatBytes($file['size'])
                ];
                
                // Сохраняем информацию о файле в JSON
                saveFileInfo($response['file']);
            } else {
                $response['error'] = 'Ошибка при загрузке файла';
            }
        } else {
            $response['error'] = 'Ошибка загрузки файла: ' . $file['error'];
        }
    } else {
        $response['error'] = 'Файл не был загружен';
    }
} else {
    $response['error'] = 'Неверный метод запроса';
}

echo json_encode($response);

// Функция для форматирования размера файла
function formatBytes($bytes, $precision = 2) {
    $units = ['B', 'KB', 'MB', 'GB', 'TB'];
    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);
    $bytes /= pow(1024, $pow);
    return round($bytes, $precision) . ' ' . $units[$pow];
}

// Функция для сохранения информации о файле
function saveFileInfo($fileInfo) {
    $infoFile = 'uploads/files.json';
    $files = [];
    
    if (file_exists($infoFile)) {
        $files = json_decode(file_get_contents($infoFile), true);
        if (!is_array($files)) {
            $files = [];
        }
    }
    
    $files[] = [
        'original_name' => $fileInfo['name'],
        'server_name' => basename($fileInfo['path']),
        'type' => $fileInfo['type'],
        'size' => $fileInfo['size'],
        'upload_date' => date('Y-m-d H:i:s'),
        'downloads' => 0
    ];
    
    file_put_contents($infoFile, json_encode($files, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// API для получения списка файлов
if (isset($_GET['action']) && $_GET['action'] === 'list') {
    $infoFile = 'uploads/files.json';
    
    if (file_exists($infoFile)) {
        $files = json_decode(file_get_contents($infoFile), true);
        echo json_encode(['files' => $files]);
    } else {
        echo json_encode(['files' => []]);
    }
    exit;
}

// API для удаления файла
if (isset($_GET['action']) && $_GET['action'] === 'delete' && isset($_GET['file'])) {
    $fileName = $_GET['file'];
    $filePath = $uploadDir . $fileName;
    
    if (file_exists($filePath)) {
        if (unlink($filePath)) {
            // Удаляем информацию из JSON
            $infoFile = 'uploads/files.json';
            if (file_exists($infoFile)) {
                $files = json_decode(file_get_contents($infoFile), true);
                $files = array_filter($files, function($file) use ($fileName) {
                    return $file['server_name'] !== $fileName;
                });
                file_put_contents($infoFile, json_encode(array_values($files), JSON_PRETTY_PRINT));
            }
            
            echo json_encode(['success' => true, 'message' => 'Файл удален']);
        } else {
            echo json_encode(['error' => 'Ошибка при удалении файла']);
        }
    } else {
        echo json_encode(['error' => 'Файл не найден']);
    }
    exit;
}
?>