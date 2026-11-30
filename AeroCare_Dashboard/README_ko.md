# AeroCare — 기내 의료지원 웹 대시보드 (시연용)

승무원용 **대시보드·환자 분석 화면**과 Whisper 기반 **실제 마이크 녹음 / 음성 파일 전사**를 결합한 로컬 웹 프로토타입입니다.
화면 속 항공편, 탑승객, 환자 상태, 응급 알림, 생체 신호, 의료장비 현황은 **전부 가상의 시연 데이터**입니다. 실시간 센서·항공사·의료 서비스와 연동되지 않으며 의료 진단이나 처치 판단에 사용하면 안 됩니다.

**설치 없이 화면만 먼저 보고 싶으면 `preview.html`을 더블클릭하세요.** 이 미리보기 파일에서는 마이크 전사가 작동하지 않습니다. 실제 작동은 서버 실행 후 `http://127.0.0.1:8501`에서 확인하세요.

## Windows 설치 (Python 3.11 권장)

1. Python 3.11 64비트를 설치하세요. `py -3.11 --version`으로 확인합니다.
2. FFmpeg를 설치하세요: `winget install --id Gyan.FFmpeg -e`. 터미널/VS Code를 다시 실행해 `ffmpeg -version`으로 확인합니다.
3. 이 폴더에서 **`install_windows.bat`** 을 실행하세요. 최초에는 PyTorch 및 Whisper 설치 시간이 걸릴 수 있습니다.
4. **`run_windows.bat`** 을 실행하면 브라우저가 자동으로 열립니다. 열리지 않으면 `http://127.0.0.1:8501`을 방문하세요.
5. **음성 문진** 영역에서 `녹음 시작 → 녹음 종료 → 음성 텍스트 변환` 또는 `파일 선택 → 음성 텍스트 변환`을 눌러 사용하세요. 마이크 접근 권한을 허용해야 합니다.
6. 종료는 서버가 실행 중인 터미널에서 `Ctrl+C`를 누르면 됩니다.

### 수동 실행

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe server.py
```

Python 가상환경 활성화가 필요하지 않습니다. `python.exe`의 경로를 직접 지정하기 때문입니다.

## 구현 범위

- 실제 작동: 브라우저 마이크 녹음(시작/중지), 녹음 미리 듣기, 음성 파일 업로드, 한국어/영어 등 전사, 복사, TXT 내려받기, 결과를 시연용 문진 기록에 추가, 사이드바 페이지 탐색 및 일부 데모 UI
- 시연 데이터: 항공편, 환자 정보, 위험도, 생체 신호, 응급 이벤트, 의료 장비, 연결 상태, 추이 그래프, 체크리스트
- 구현되지 않음: 실시간 생체 신호 측정, 자동 의료 진단, 실제 의사 연결, 항공기 시스템 연동, 환자 데이터 저장소, 사용자 인증
- 보안: 서버는 **127.0.0.1**에서만 수신합니다. 전사 입력은 **로컬 Whisper**로 처리하며 서버는 임시 오디오 파일을 요청 종료 시 삭제합니다. 전사 결과는 현재 브라우저 페이지 메모리에만 보관되며 새로고침 시 초기화됩니다. 의료·개인정보가 포함된 실제 환자 데이터를 넣지 않는 것을 권장합니다.
- 첫 전사 시 모델(`base`)을 인터넷으로 내려받을 수 있습니다. 이후 캐시가 있으면 오프라인 처리됩니다. GPU/CPU 상태에 따라 속도가 다릅니다.
- `AEROCARE_WHISPER_MODEL=tiny`로 환경 변수를 설정한 뒤 실행하면 더 빠르지만 일반적으로 정확도가 낮은 모델을 선택할 수 있습니다.

## 파일

```text
AeroCare_Dashboard/
  preview.html             # 설치 없이 열 수 있는 UI 미리보기 (음성전사 미작동)
  server.py                # FastAPI + Whisper 변환 API
  requirements.txt
  static/index.html        # UI
  static/styles.css        # 디자인
  static/app.js            # 화면 동작 + 녹음/업로드
  install_windows.bat
  run_windows.bat
  README_ko.md
```

### 문제 해결

- `ffmpeg`를 찾을 수 없으면 `winget install --id Gyan.FFmpeg -e` 후 터미널을 다시 열어야 합니다.
- `No module named whisper`이면 `install_windows.bat` 재실행 또는 `.venv\Scripts\python.exe -m pip install -r requirements.txt`.
- 마이크가 안 되면 Windows **설정 > 개인정보 및 보안 > 마이크**에서 브라우저의 권한을 확인하세요.
- 브라우저 음성 녹음은 `localhost` 또는 `https` 보안 컨텍스트에서만 가능합니다. 이 앱은 로컬 `127.0.0.1`로 제공됩니다.
