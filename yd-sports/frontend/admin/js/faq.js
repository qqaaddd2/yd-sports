// ========== 基础配置 ==========
const API_BASE_URL = "http://aliyun.jianghao.xyz:3001/api";
let currentOperation = "add";

document.addEventListener("DOMContentLoaded", () => {
  validateLoginStatus();
  initSidebarToggle();
  initLogout();
  loadFaqList();
  initAddFaqBtn();
  initModalClose();
  initCancelBtn();
  initFaqFormSubmit();
});

// ========== 1. 验证登录状态 ==========
function validateLoginStatus() {
  const token = localStorage.getItem("yd_sports_admin_token");
  if (!token) window.location.href = "login.html";
}

// ========== 2. 折叠侧边栏 ==========
function initSidebarToggle() {
  const toggleBtn = document.getElementById("toggleSidebar");
  const sidebar = document.getElementById("sidebar");
  toggleBtn.addEventListener("click", () => sidebar.classList.toggle("sidebar-collapsed"));
}

// ========== 3. 退出登录 ==========
function initLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  logoutBtn.addEventListener("click", () => {
    if (confirm("确定退出登录？")) {
      localStorage.removeItem("yd_sports_admin_token");
      window.location.href = "login.html";
    }
  });
}

// ========== 4. 加载FAQ列表 ==========
function loadFaqList() {
  const token = localStorage.getItem("yd_sports_admin_token");
  const tableBody = document.getElementById("faqTableBody");
  const total = document.getElementById("faqTotal");

  fetch(`${API_BASE_URL}/faq/list`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200 && data.data.length > 0) {
        total.textContent = data.data.length;
        tableBody.innerHTML = "";
        data.data.forEach((faq, index) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="px-6 py-4">${index + 1}</td>
            <td class="px-6 py-4 text-gray-800">${faq.question}</td>
            <td class="px-6 py-4 text-gray-600">${faq.answer.substring(0, 80)}${faq.answer.length > 80 ? "..." : ""}</td>
            <td class="px-6 py-4">${faq.sort || 0}</td>
            <td class="px-6 py-4 text-sm font-medium">
              <button class="text-blue-600 hover:text-blue-800 mr-3" onclick="editFaq(${faq.id})">
                <i class="fa-solid fa-edit mr-1"></i>编辑
              </button>
              <button class="text-red-600 hover:text-red-800" onclick="deleteFaq(${faq.id})">
                <i class="fa-solid fa-trash mr-1"></i>删除
              </button>
            </td>`;
          tableBody.appendChild(tr);
        });
      } else {
        total.textContent = "0";
        tableBody.innerHTML = `
          <tr><td colspan="5" class="px-6 py-10 text-center text-gray-500">暂无FAQ数据</td></tr>`;
      }
    })
    .catch(() => {
      tableBody.innerHTML = `
        <tr><td colspan="5" class="px-6 py-10 text-center text-red-500">加载失败，请检查网络</td></tr>`;
    });
}

// ========== 5. 新增FAQ按钮 ==========
function initAddFaqBtn() {
  const addBtn = document.getElementById("addFaqBtn");
  addBtn.addEventListener("click", () => {
    currentOperation = "add";
    document.getElementById("modalTitle").textContent = "新增问题";
    document.getElementById("faqForm").reset();
    document.getElementById("faqId").value = "";
    document.getElementById("faqModal").classList.remove("hidden");
  });
}

// ========== 6. 关闭弹窗 ==========
function initModalClose() {
  const modal = document.getElementById("faqModal");
  const closeBtn = document.getElementById("closeModalBtn");
  if (closeBtn)
    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}

// ========== 7. 取消按钮 ==========
function initCancelBtn() {
  document.getElementById("cancelBtn").addEventListener("click", () => {
    document.getElementById("faqModal").classList.add("hidden");
  });
}

// ========== 8. 编辑FAQ ==========
function editFaq(id) {
  const token = localStorage.getItem("yd_sports_admin_token");
  const modal = document.getElementById("faqModal");
  currentOperation = "edit";
  document.getElementById("modalTitle").textContent = "编辑问题";

  fetch(`${API_BASE_URL}/faq/detail/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        const faq = data.data;
        document.getElementById("faqId").value = faq.id;
        document.getElementById("faqQuestion").value = faq.question;
        document.getElementById("faqAnswer").value = faq.answer;
        document.getElementById("faqSort").value = faq.sort || 0;
        modal.classList.remove("hidden");
      } else {
        alert("加载失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，加载详情失败"));
}

// ========== 9. 表单提交 ==========
function initFaqFormSubmit() {
  const form = document.getElementById("faqForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const token = localStorage.getItem("yd_sports_admin_token");
    const faqId = document.getElementById("faqId").value;
    const faqData = {
      question: document.getElementById("faqQuestion").value.trim(),
      answer: document.getElementById("faqAnswer").value.trim(),
      sort: document.getElementById("faqSort").value.trim() || 0,
    };

    const url =
      currentOperation === "add"
        ? `${API_BASE_URL}/faq/add`
        : `${API_BASE_URL}/faq/edit/${faqId}`;
    const method = currentOperation === "add" ? "POST" : "PUT";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(faqData),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === 200) {
          alert("保存成功！");
          document.getElementById("faqModal").classList.add("hidden");
          loadFaqList();
        } else {
          alert("保存失败：" + data.msg);
        }
      })
      .catch(() => alert("网络错误，请稍后再试"));
  });
}

// ========== 10. 删除FAQ ==========
function deleteFaq(id) {
  if (!confirm("确认删除该问题？")) return;
  const token = localStorage.getItem("yd_sports_admin_token");

  fetch(`${API_BASE_URL}/faq/delete/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        alert("删除成功！");
        loadFaqList();
      } else {
        alert("删除失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，删除失败"));
}
