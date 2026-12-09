# 2026 NEXT PICK : AI 채용 시뮬레이션 리그

국립한밭대학교 대학일자리본부 취업 경진대회 안내·접수 페이지 (GitHub Pages).
운영 문의: 대학일자리본부 042-828-8624 · nagajob82@hanbat.ac.kr

## 이 저장소에 두지 않는 것

관리자 대시보드(`admin.html`)와 1차 서류심사 코드(`assets/np-admin.js`)는 **이 저장소에 올리지 않습니다.**
GitHub Pages 로 공개되는 파일은 주소를 아는 사람이면 누구나 열어 볼 수 있어, 심사 프롬프트와
페르소나 채점 규칙이 지원자에게 노출되기 때문입니다. (2026-12-09 제보로 확인·조치)

관리자 화면은 담당자 PC 에 보관하는 자립형 파일
`NEXTPICK2026_관리자_담당자PC전용.html` 하나로 사용합니다. 심사 규칙을 고칠 때도
이 저장소가 아니라 그 파일을 고치세요.

접수 서버(Google Apps Script)는 `adminList` · `adminUpdate` · `adminImport` 요청에 대해
서버 쪽에서 관리자 키를 검사합니다. 키 검사를 화면(JavaScript)으로 옮기지 마세요.
