/**
 * 英动上门体育 - 官网动态交互脚本
 * 适配后端接口: http://aliyun.jianghao.xyz:3001/api
 */

const API_BASE_URL = 'http://aliyun.jianghao.xyz:3001/api';

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  initMenuToggle();
  loadCourses();
  loadAdvantages();
  loadCoaches();
  loadComments();
  loadFaqs();
  initReservationForm();
});

// ====================================================
// 1. 导航栏菜单切换（移动端）
// ====================================================
function initMenuToggle() {
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!menuBtn || !mobileMenu) return;
  menuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
}

// ====================================================
// 2. 加载课程模块
// ====================================================
function loadCourses() {
  const container = document.getElementById('courseList');
  if (!container) return;
  fetch(`${API_BASE_URL}/course/list`)
    .then(res => res.json())
    .then(({ code, data }) => {
      if (code !== 200 || !data.length) {
        container.innerHTML = `<p class="text-center text-gray-500 py-10">暂无课程数据</p>`;
        return;
      }

      container.innerHTML = data.map(course => `
        <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden">
          <img src="${course.cover}" alt="${course.title}" class="w-full h-48 object-cover">
          <div class="p-6">
            <h3 class="text-xl font-semibold mb-2 text-gray-800">${course.title}</h3>
            <p class="text-gray-600 text-sm mb-3">${course.target || ''}</p>
            <p class="text-green-600 font-bold mb-3">¥${course.price}</p>
            <p class="text-gray-500 text-sm mb-4">课程时长：${course.duration}</p>
            <a href="#reserve" class="inline-block bg-green-600 text-white px-4 py-2 rounded-full hover:bg-green-700 transition-colors">立即预约</a>
          </div>
        </div>
      `).join('');

      // 同时加载课程下拉选项
      loadCourseOptions(data);
    })
    .catch(() => {
      container.innerHTML = `<p class="text-center text-red-500 py-10">课程加载失败，请稍后重试</p>`;
    });
}

// 课程下拉选项填充（预约表单用）
function loadCourseOptions(courses) {
  const select = document.getElementById('courseSelect');
  if (!select) return;
  courses.forEach(course => {
    const option = document.createElement('option');
    option.value = course.id;
    option.textContent = course.title;
    select.appendChild(option);
  });
}

// ====================================================
// 3. 加载优势模块
// ====================================================
function loadAdvantages() {
  const container = document.getElementById('advantageList');
  if (!container) return;
  fetch(`${API_BASE_URL}/advantage/list`)
    .then(res => res.json())
    .then(({ code, data }) => {
      if (code !== 200 || !data.length) {
        container.innerHTML = `<p class="text-center text-gray-500 py-10">暂无优势数据</p>`;
        return;
      }

      container.innerHTML = data.map(adv => `
        <div class="bg-white p-8 rounded-xl shadow-md hover:shadow-lg transition-all">
          <div class="text-green-600 text-4xl mb-4">
            <i class="fa-solid fa-star"></i>
          </div>
          <h3 class="text-xl font-semibold mb-2">${adv.title}</h3>
          <p class="text-gray-600">${adv.desc}</p>
        </div>
      `).join('');
    })
    .catch(() => {
      container.innerHTML = `<p class="text-center text-red-500 py-10">加载优势失败</p>`;
    });
}

// ====================================================
// 4. 加载师资团队模块
// ====================================================
function loadCoaches() {
  const container = document.getElementById('coachList');
  if (!container) return;
  fetch(`${API_BASE_URL}/coach/list`)
    .then(res => res.json())
    .then(({ code, data }) => {
      if (code !== 200 || !data.length) {
        container.innerHTML = `<p class="text-center text-gray-500 py-10">暂无师资数据</p>`;
        return;
      }

      container.innerHTML = data.map(coach => `
        <div class="min-w-[200px] bg-white rounded-xl shadow-md p-4 text-center">
          <img src="${coach.avatar}" alt="${coach.name}" class="w-24 h-24 rounded-full object-cover mx-auto mb-3">
          <h4 class="text-lg font-semibold">${coach.name}</h4>
          <p class="text-green-600 text-sm mb-1">${coach.title}</p>
          <p class="text-gray-500 text-sm">${coach.specialty}</p>
        </div>
      `).join('');
    })
    .catch(() => {
      container.innerHTML = `<p class="text-center text-red-500 py-10">加载师资失败</p>`;
    });
}

// ====================================================
// 5. 加载学员评价模块
// ====================================================
function loadComments() {
  const container = document.getElementById('commentList');
  if (!container) return;
  fetch(`${API_BASE_URL}/comment/list`)
    .then(res => res.json())
    .then(({ code, data }) => {
      if (code !== 200 || !data.length) {
        container.innerHTML = `<p class="text-center text-gray-500 py-10">暂无评价数据</p>`;
        return;
      }

      container.innerHTML = data.map(comment => `
        <div class="min-w-[300px] bg-white rounded-xl shadow-md p-6">
          <div class="flex items-center mb-4">
            <img src="${comment.avatar}" alt="${comment.username}" class="w-12 h-12 rounded-full object-cover mr-4">
            <div>
              <h4 class="font-semibold text-gray-800">${comment.username}</h4>
              <p class="text-sm text-green-600">${comment.course}</p>
            </div>
          </div>
          <p class="text-gray-600 text-sm">${comment.content}</p>
        </div>
      `).join('');
    })
    .catch(() => {
      container.innerHTML = `<p class="text-center text-red-500 py-10">加载评价失败</p>`;
    });
}

// ====================================================
// 6. 加载常见问题（FAQ）
// ====================================================
function loadFaqs() {
  const container = document.getElementById('faqList');
  if (!container) return;
  fetch(`${API_BASE_URL}/faq/list`)
    .then(res => res.json())
    .then(({ code, data }) => {
      if (code !== 200 || !data.length) {
        container.innerHTML = `<p class="text-center text-gray-500 py-10">暂无FAQ数据</p>`;
        return;
      }

      container.innerHTML = data.map(faq => `
        <div class="border border-gray-200 rounded-lg overflow-hidden">
          <button class="w-full text-left px-5 py-4 bg-gray-50 hover:bg-gray-100 font-semibold text-gray-800 flex justify-between items-center" onclick="toggleFaq(this)">
            ${faq.question}
            <i class="fa-solid fa-chevron-down text-sm text-gray-500"></i>
          </button>
          <div class="hidden px-5 py-4 text-gray-600 bg-white">${faq.answer}</div>
        </div>
      `).join('');
    })
    .catch(() => {
      container.innerHTML = `<p class="text-center text-red-500 py-10">加载FAQ失败</p>`;
    });
}

// FAQ 折叠切换
function toggleFaq(btn) {
  const answer = btn.nextElementSibling;
  const icon = btn.querySelector('i');
  answer.classList.toggle('hidden');
  icon.classList.toggle('rotate-180');
}

// ====================================================
// 7. 预约表单提交
// ====================================================
function initReservationForm() {
  const form = document.getElementById('reserveForm');
  const successModal = document.getElementById('successModal');
  const closeModal = document.getElementById('closeModal');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      course_id: form.course_id.value,
      reserve_date: form.reserve_date.value,
      note: form.note.value.trim()
    };

    if (!formData.name || !formData.phone) {
      alert('请填写孩子姓名和联系电话');
      return;
    }

    fetch(`${API_BASE_URL}/reservation/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
      .then(res => res.json())
      .then(({ code }) => {
        if (code === 200) {
          form.reset();
          successModal.classList.remove('hidden');
        } else {
          alert('提交失败，请稍后再试');
        }
      })
      .catch(() => alert('网络错误，请检查您的网络连接'));
  });

  if (closeModal && successModal) {
    closeModal.addEventListener('click', () => {
      successModal.classList.add('hidden');
    });
  }
}
