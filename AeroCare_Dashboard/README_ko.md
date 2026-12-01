# AeroCare 환자·문진 저장 버전

기내 의료지원 웹 프로토타입. 환자 5명은 전부 가상 데이터입니다.

## VS Code에서 Windows 실행

1. VS Code와 Microsoft Python 확장을 설치합니다.
2. Python 3.11을 준비합니다. PowerShell에서 `py -3.11 --version`으로 확인합니다.
3. VS Code에서 이 폴더(`server.py`가 있는 `AeroCare_Dashboard`)를 엽니다.
4. 터미널 > 새 터미널을 열고 아래 명령을 차례로 실행합니다.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-web.txt
.\.venv\Scripts\python.exe server.py
```

브라우저에서 http://127.0.0.1:8501 을 엽니다. 터미널은 실행한 채로 둡니다.
종료는 Ctrl+C, 다음 실행부터는 마지막 명령만 사용합니다.
VS Code의 Python: Select Interpreter에서 `.venv\Scripts\python.exe`를 선택합니다.
Live Server나 루트의 Streamlit app.py로 실행하지 않습니다.

## 먼저 확인할 기능

- 승객 관리에서 김하나를 선택합니다.
- 문진 입력란에 `10분 전부터 어지럽고 식은땀이 납니다.`를 입력합니다.
- 문진 기록에 추가를 누릅니다.
- 다른 환자로 전환하여 기록이 섞이지 않는지 확인합니다.
- 새로고침 또는 서버 재시작 후 김하나를 다시 선택하면 저장한 기록이 남아 있습니다.
- 환자 변경 시 저장하지 않은 문진·녹음이 있으면 확인 후 비웁니다.
- 새로고침 직후에는 첫 번째 환자가 선택됩니다. 작성 중인 미저장 문진은 복원되지 않습니다.

## 음성 기능 추가 설치

텍스트 기능 확인 후 서버를 Ctrl+C로 종료하고 실행합니다.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
winget install --id Gyan.FFmpeg -e
```

FFmpeg 설치 후 VS Code를 완전히 종료하고 다시 엽니다.
`ffmpeg -version`을 확인하고 서버를 실행합니다.
녹음 시작 → 녹음 종료 → 음성을 텍스트로 변환 → 내용 확인·수정 → 문진 기록에 추가.
최초 Whisper 모델 다운로드에는 인터넷이 필요합니다. GPU는 필수가 아닙니다.
기존 install_windows.bat은 음성 기능까지 설치하며 run_windows.bat으로 실행할 수도 있습니다.

## 저장 구조

- `patients.py`: 가상 환자 초기 데이터, SQLite 저장 및 환자별 조회 API
- `server.py`: 웹 서버와 기존 Whisper 전사 API
- `static/app.js`: 환자 선택, 음성·텍스트 입력, 저장·조회
- `data/aerocare.sqlite3`: 실행 시 자동 생성되는 DB. 재시작 시 기존 기록을 유지합니다.
- 음성 파일은 전사 후 삭제됩니다. 저장 버튼을 누른 문진 텍스트만 DB에 남습니다.
- 가상 환자 프로필은 최초 생성 이후 DB에 유지됩니다. 코드의 SEEDS 수정이 기존 DB에 자동 반영되지는 않습니다.
- 기존 preview.html은 예전 정적 시안이며 새 기능 확인용이 아닙니다.

## API

- GET /api/patients
- GET /api/patients/{patient_id}
- GET /api/patients/{patient_id}/records
- POST /api/patients/{patient_id}/records: {"text":"문진 내용","language":"ko"}
- POST /api/transcribe: 기존 음성 전사

## 이번 범위와 이후 작업

구현: 가상 환자 5명, 검색·선택·개별 상세, 문진 직접 입력 및 전사 결과 수정, 환자별 영구 저장·조회.
미구현: 환자 생성·수정 UI, 활력징후 입력·추이, AI 요약·위험도 산출, 실제 통신, 인증·공개 배포.
의료 가이드·장비·통신 메뉴는 기존 시연 화면입니다.
환자 상세에서 기존의 고정 생체 신호·위험도·예시 문진은 표시하지 않습니다.

## 검증

API 테스트(별도 임시 DB 사용):

```powershell
.\.venv\Scripts\python.exe -m pip install httpx
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

환자 5명, 환자별 기록 분리, 재초기화 시 보존, 공백·길이 검증, 없는 환자 오류를 확인합니다.
개발 환경에서 API 테스트와 Python/JavaScript 문법 검사를 통과했습니다.
개발 환경의 브라우저 실행 제약으로 화면 자동화 검증과 실제 마이크 전사는 완료하지 못했습니다.
