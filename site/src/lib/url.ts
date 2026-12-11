/** 배포 경로(base). GitHub Pages(프로젝트 사이트)에서는 '/wdyb', 로컬·자체 도메인에서는 ''. */
export const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** 사이트 안 경로('/b/lodge/')에 배포 경로를 붙입니다. 외부 주소(https://…)는 그대로 둡니다.
 *  사이트 안 링크는 반드시 이 함수로 만드세요. 그냥 '/…' 로 쓰면 GitHub Pages 에서 깨집니다. */
export const u = (path: string): string => (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(path) ? path : BASE + path);
