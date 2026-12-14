<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Метод не поддерживается'], JSON_UNESCAPED_UNICODE);
    exit;
}

$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    $data = $_POST;
}

$fullName = trim((string)($data['full_name'] ?? ''));
$phone    = trim((string)($data['phone'] ?? ''));
$email    = trim((string)($data['email'] ?? ''));
$courseId = (int)($data['course_id'] ?? 0);
$consent  = !empty($data['consent']);

$errors = [];

if (!preg_match('/^[А-ЯЁа-яё]+(\s+[А-ЯЁа-яё]+)+$/u', $fullName)) {
    $errors['full_name'] = 'Введите ФИО кириллицей (минимум два слова)';
}

if (!preg_match('/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/', $phone)) {
    $errors['phone'] = 'Формат телефона: +7(XXX)-XXX-XX-XX';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Введите корректный e-mail';
}

if ($courseId <= 0) {
    $errors['course_id'] = 'Выберите курс';
}

if (!$consent) {
    $errors['consent'] = 'Необходимо согласие на обработку персональных данных';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errors' => $errors], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $pdo = new PDO(
        'mysql:host=127.0.0.1;dbname=language_portal2;charset=utf8mb4',
        'root',
        '',
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );

    $stmtCheck = $pdo->prepare('SELECT id FROM courses WHERE id = ?');
    $stmtCheck->execute([$courseId]);

    if (!$stmtCheck->fetch()) {
        http_response_code(422);
        echo json_encode(['ok' => false, 'errors' => ['course_id' => 'Курс не найден']], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO applications (full_name, phone, email, course_id) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$fullName, $phone, $email, $courseId]);

    echo json_encode(['ok' => true, 'id' => (int)$pdo->lastInsertId()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Ошибка сохранения в БД'], JSON_UNESCAPED_UNICODE);
}
