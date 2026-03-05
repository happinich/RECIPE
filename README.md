# 🍳 Visual Recipe AI

AI를 활용해 음식 이름을 입력하면 멋진 **스케치 노트(Graphic Recording) 스타일의 비주얼 레시피**를 생성해주는 웹 애플리케이션입니다.

![Splash Preview](images/splash.png)

## 🚀 주요 기능

- **AI 비주얼 레시피 생성**: Gemini 3 Flash Preview(텍스트)와 Nano Banana Pro(이미지)를 결합한 고품질 레시피 생성.
- **이미지 내 다국어 지원**: 이미지 속 텍스트 라벨을 한글 또는 영문으로 선택 가능.
- **레시피 갤러리**: 생성된 레시피를 보관하고 언제든 다시 확인할 수 있는 공유 갤러리.
- **다이나믹 테마 시스템**: 다크(Dark), 라이트(Light), 웜톤(Warm) 테마 지원 및 사용자 설정 유지.
- **프린트 최적화**: 생성된 레시피를 A4 규격에 맞춰 깔끔하게 인쇄 가능.
- **프롬프트 투명성**: 이미지 생성에 사용된 상세 AI 프롬프트 확인 기능.
- **로딩 중 요리 상식**: 레시피가 생성되는 동안 50가지 랜덤 요리 상식 제공.

## 🛠 기술 스택

- **Frontend**: Vanilla JavaScript (ES6+), CSS3 (Glassmorphism UI), HTML5.
- **Backend**: PHP 7.4+ (AWS LAMP Stack 기반).
- **Database**: MySQL (RECIPE_DB).
- **AI Models**: 
  - `gemini-3-flash-preview` (Recipe Text & Image Prompt Generation).
  - `gemini-3-pro-image-preview` (Nano Banana Pro - Image Rendering).

## ⚙️ 설치 및 설정 방법 (Self-Hosting)

### 1. 전제 조건
- PHP 7.4 이상이 설치된 웹 서버.
- MySQL/MariaDB 데이터베이스.
- Google Gemini API Key.

### 2. 저장소 클론 및 설정
```bash
git clone https://github.com/happinich/RECIPE.git
cd RECIPE
```

### 3. 보안 설정 (Credentials)
`api/config.sample.php` 파일을 복사하여 `api/config.php`를 생성하고 실제 정보를 입력합니다.
```bash
cp api/config.sample.php api/config.php
```
```php
// api/config.php
return [
    'gemini_api_key' => 'YOUR_GEMINI_API_KEY',
    'db' => [
        'host' => 'localhost',
        'user' => 'your_user',
        'pass' => 'your_password',
        'name' => 'RECIPE_DB'
    ]
];
```

### 4. 데이터베이스 초기화
별도의 마이그레이션 없이, 브라우저에서 `index.html` 접속 또는 API 호출 시 `api/db_config.php`가 자동으로 데이터베이스와 `visual_recipes` 테이블을 생성합니다.

## 📁 디렉토리 구조
- `/api`: 백엔드 PHP 로직 및 DB 설정.
- `/css`: 테마 및 글래스모피즘 스타일링.
- `/js`: 프론트엔드 비즈니스 로직 및 테마 컨트롤러.
- `/images`: 생성된 레시피 이미지 및 에셋.

## 🛡️ 보안 사항
- `api/config.php`는 `.gitignore`에 포함되어 있어 실제 키가 공개 저장소에 유출되지 않도록 보호됩니다.
- 배포 시 `api/config.sample.php`를 참고하여 환경에 맞는 설정이 필요합니다.

## 📝 라이선스
이 프로젝트는 개인 학습 및 포트폴리오 목적으로 제작되었습니다. 자유롭게 수정 및 배포가 가능합니다.
