/* 임시 문구, 사업부, 뉴스, 교체할 이미지의 경로는 여기에서 관리한다. */
const SGH = {
  brand: "SoongGlobalHoldings",
  assets: {
    logo: {src:"assets/logo.svg"},
    background: {src:"assets/background.svg"},
    object: {src:"assets/orbital-poster.webp", guide:false},
    headquarters: {src:"assets/hq-photo.webp", guide:false, alt:{ko:"",en:""}}
  },
  services: {tools:"SoongTools", labs:"SoongLabs", studio:"SoongStudio"},
  copy: {
    ko: {
      footerGroup:"그룹 소개", footerAbout:"회사 소개", footerBusiness:"사업 영역", footerResearch:"연구개발", footerBrands:"브랜드", footerInfo:"정보", footerNews:"그룹 소식", footerSitemap:"사이트맵",
      originalBrands:"오리지널 브랜드", domesticBrands:"국내기업", globalBrands:"해외기업",
      line1:"Imagination", line2:"into Reality.",
      subtitle:"상상은 기술이 되고, 기술은 현실이 됩니다.",
      business:"OUR BUSINESS", toolsTag:"Software & Platform", labsTag:"AI & R&D", studioTag:"Games & Contents",
      objectGuide:"01 / 금속 오브제 배치 가이드", hqGuide:"02 / 사옥 이미지 배치 가이드",
      menuLabel:"사이트 메뉴", navLabel:"주 메뉴", languageLabel:"언어", closeLabel:"닫기", newsLabel:"그룹 소식", pagerLabel:"뉴스 목록 선택", businessLabel:"사업 영역 전체", skip:"본문으로 이동",
      panes:{
        about:["숭늉그룹","SoongGlobalHoldings는 소프트웨어, 연구개발, 게임과 콘텐츠 프로젝트를 소개합니다."],
        index:["사이트 메뉴","",["about","business","labs","news"]],
        business:["사업영역","",["tools","labs","studio"]],
        tools:["SoongTools","소프트웨어 및 플랫폼 프로젝트."],
        labs:["SoongLabs","AI 및 연구개발 프로젝트."],
        studio:["SoongStudio","게임 및 콘텐츠 프로젝트."],
        news:["News",""]
      },
      news:[
        ["[12.07] 숭툴즈 v3.2 업데이트 안내","[12.04] Project REMORA 연구개발 리포트 공개"],
        ["[예시] 숭툴즈 개발 소식"],["[예시] 연구개발 프로젝트 소식"],["[예시] 스튜디오 프로젝트 소식"]
      ]
    },
    en: {
      footerGroup:"Our Group", footerAbout:"About SGH", footerBusiness:"Our Business", footerResearch:"R&D", footerBrands:"Brands", footerInfo:"Information", footerNews:"Group News", footerSitemap:"Sitemap",
      originalBrands:"Original brands", domesticBrands:"Domestic", globalBrands:"Global",
      line1:"Imagination", line2:"into Reality.",
      subtitle:"Imagination becomes technology, and technology becomes reality.",
      business:"OUR BUSINESS", toolsTag:"Software & Platform", labsTag:"AI & R&D", studioTag:"Games & Contents",
      objectGuide:"01 / METALLIC OBJECT GUIDE", hqGuide:"02 / HEADQUARTERS IMAGE GUIDE",
      menuLabel:"Site menu", navLabel:"Main navigation", languageLabel:"Language", closeLabel:"Close", newsLabel:"Group news", pagerLabel:"Select a news page", businessLabel:"All business divisions", skip:"Skip to main content",
      panes:{
        about:["SoongGlobalHoldings","Explore the group’s software, R&D, games and content projects."],
        index:["Site menu","",["about","business","labs","news"]],
        business:["Our business","",["tools","labs","studio"]],
        tools:["SoongTools","Software and platform projects."],
        labs:["SoongLabs","AI and research projects."],
        studio:["SoongStudio","Games and content projects."],
        news:["News",""]
      },
      news:[
        ["[12.07] SoongTools v3.2 update","[12.04] Project REMORA R&D report"],
        ["[Sample] SoongTools development news"],["[Sample] Research project news"],["[Sample] Studio project news"]
      ]
    }
  }
};
