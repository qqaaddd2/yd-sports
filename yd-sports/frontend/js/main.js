// 后端接口地址
const API_BASE_URL = 'http://aliyun.jianghao.xyz:3001/api';

// 页面加载后
document.addEventListener('DOMContentLoaded', () => {
  loadCourses();
  loadAdvantages();
  loadCoaches();
  loadComments();
  loadFaqs();
  initReserveForm();
});

// 加载课程
function loadCourses() {
  fetch(`${API_BASE_URL}/course/list`)
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('courseList');
      list.innerHTML = data.data.map(c => `
        <div class="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
          <img src="${c.cover}" alt="${c.title}" class="w-full h-48 object-cover">
          <div class="p-4">
            <h3 class="font-bold text-lg mb-2">${c.title}</h3>
            <p class="text-green-600 font-semibold mb-2">￥${c.price}</p>
            <p class="text-sm text-gray-600">${c.target}</p>
          </div>
        </div>
      `).join('');
    });
}

// 加载优势
function loadAdvantages() {
  fetch(`${API_BASE_URL}/advantage/list`)
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('advantageList');
      list.innerHTML = data.data.map(a => `
        <div class="bg-white rounded-lg shadow p-6 text-center hover:shadow-md transition">
          <h3 class="font-bold text-lg mb-2 text-green-600">${a.title}</h3>
          <p class="text-gray-600">${a.desc}</p>
        </div>
      `).join('');
    });
}

// 加载教练
function loadCoaches() {
  fetch(`${API_BASE_URL}/coach/list`)
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('coachList');
      list.innerHTML = data.data.map(coach => `
        <div class="bg-white rounded-lg shadow text-center p-4 hover:shadow-lg transition">
          <img src="${coach.avatar}" class="w-32 h-32 mx-auto rounded-full object-cover mb-3">
          <h3 class="font-bold text-lg">${coach.name}</h3>
          <p class="text-green-600 text-sm">${coach.title}</p>
          <p class="text-gray-500 text-sm mt-2">${coach.specialty}</p>
        </div>
      `).join('');
    });
}

// 加载评价
function loadComments() {
  fetch(`${API_BASE_URL}/comment/list`)
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('commentList');
      list.innerHTML = data.data.map(c => `
        <div class="bg-white rounded-xl shadow p-6 text-center">
          <img src="${c.avatar}" class="w-20 h-20 mx-auto rounded-full object-cover mb-3">
          <p class="italic text-gray-600 mb-2">“${c.content}”</p>
          <h4 class="font-bold">${c.username}</h4>
          <p class="text-green-600 text-sm">${c.course}</p>
        </div>
      `).join('');
    });
}

// 加载 FAQ
function loadFaqs() {
  fetch(`${API_BASE_URL}/faq/list`)
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('faqList');
      list.innerHTML = data.data.map(f => `
        <div class="border border-gray-200 rounded-lg bg-white p-4">
          <p class="font-bold text-green-600 mb-2">Q: ${f.question}</p>
          <p class="text-gray-700">A: ${f.answer}</p>
        </div>
      `).join('');
    });
}

// 预约表单提交
function initReserveForm() {
  const form = document.getElementById('reserveForm');
  const msg = document.getElementById('reserveMsg');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = {
      name: form.name.value,
      phone: form.phone.value,
      course_name: form.course_name.value,
      reserve_date: form.reserve_date.value,
      remark: form.remark.value
    };

    fetch(`${API_BASE_URL}/reservation/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(resData => {
        msg.classList.remove('hidden');
        msg.textContent = resData.msg;
        form.reset();
      })
      .catch(() => {
        msg.classList.remove('hidden');
        msg.textContent = '提交失败，请稍后再试';
      });
  });
}
