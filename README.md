# SoongGlobalHoldings · 숭늉그룹

숭늉그룹 공식 홈페이지 소스. 공식 주소: https://soong.pe.kr/

## 로컬 확인과 수정

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

http://127.0.0.1:8080/ 에서 확인한다. 별도 설치나 빌드는 필요 없다.
단일 HTML 미리보기는 `python make-preview.py --output preview.html`로 만든다.

- `docs/index.html`, `docs/styles.css`: 페이지 구조와 반응형 레이아웃.
- `docs/content.js`, `docs/app.js`: 문구·링크·콘텐츠와 UI 동작.
- `docs/assets/`: CI·브랜드 로고, 파비콘, 배경·사옥·대체 이미지·폰트.
- `docs/orbital/`: Three.js 기반 3D 모션과 조명, 벤더 라이선스와 HDRI 출처 포함.

## Cloudflare Pages 배포 및 업데이트

현재 공식 호스팅은 Cloudflare Pages의 무료 `sgh-homepage` 프로젝트다. GitHub 저장소는 원본 관리용이고, 커밋만으로는 자동 배포되지 않는다.

1. 사이트 파일은 `docs/`에서 수정하고 PC·모바일을 로컬에서 확인한 뒤 `main`에 커밋한다.
2. `docs/` **안의 파일과 폴더**만 ZIP으로 묶는다. 압축을 열었을 때 최상위에 `index.html`, `assets/`, `orbital/`이 보여야 한다. 이전 GitHub Pages 설정 파일인 `CNAME`과 `.nojekyll`은 업로드하지 않는다.
3. Cloudflare 대시보드 → Workers & Pages → **sgh-homepage** → Create deployment → Production으로 ZIP을 올린다. 별도 빌드는 필요 없다.
4. 배포 후 [대표 주소](https://soong.pe.kr/)와 [Cloudflare 기본 주소](https://sgh-homepage.pages.dev/)를 확인한다. `www.soong.pe.kr`은 전용 301 규칙으로 HTTPS 대표 주소에 연결하며 경로와 쿼리를 유지한다.

대표 도메인은 이 Pages 프로젝트의 Custom domains에서 관리한다. Cloudflare DNS의 루트(@)는 `sgh-homepage.pages.dev`, `www`는 `soong.pe.kr`을 향하는 프록시 CNAME이다. 기존 네임서버와 `tools.soong.pe.kr` / `sungtools-folder-gacha` 프로젝트는 이 사이트 배포와 별개다.

[Cloudflare Pages 직접 업로드 안내](https://developers.cloudflare.com/pages/get-started/direct-upload/)
