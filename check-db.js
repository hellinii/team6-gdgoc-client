// 브라우저 개발자 도구 콘솔에서 실행하거나 Node.js로 실행
// 현재 로그인한 유저 정보 확인

// 브라우저 콘솔에서 실행 시
const authData = JSON.parse(localStorage.getItem('club.auth') || '{}');
const token = authData.accessToken;

if (!token) {
  console.log('로그인이 필요합니다.');
} else {
  fetch('https://gdgoc.mooo.com/api/v1/members/me', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    credentials: 'include'
  })
  .then(res => res.json())
  .then(data => {
    console.log('현재 유저 정보:', data);
  })
  .catch(err => {
    console.error('에러:', err);
  });
}
