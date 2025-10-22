// ========== 基础配置 ==========
const API_BASE_URL = "http://aliyun.jianghao.xyz:3001/api";
let currentOperation = "add"; // 当前操作类型（add/edit）

document.addEventListener("DOMContentLoaded", () => {
  validateLoginStatus();
  initSidebarToggle();
  initLogout();
  loadAdvList();
  initAddAdvBtn();
  initModalClose();
  initCancelBtn();
  initAdvFormSubmit();
});

// ========== 1. 验证登录状态 ==========
function validateLoginStatus() {
  const token = localStorage.getItem("yd_sports_admin_token");
  if (!token) {
    window.location.href = "login.html";
  }
}

// ========== 2. 折叠侧边栏 ==========
function initSidebarToggle() {
  const toggleBtn = document.getElementById("toggleSidebar");
  const sidebar = document.getElementById("sidebar");
  toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("sidebar-collapsed");
  });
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

// ========== 4. 加载优势列表 ==========
function loadAdvList() {
  const token = localStorage.getItem("yd_sports_admin_token");
  const tableBody = document.getElementById("advTableBody");
  const total = document.getElementById("advTotal");

  fetch(`${API_BASE_URL}/advantage/list`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200 && data.data.length > 0) {
        total.textContent = data.data.length;
        tableBody.innerHTML = "";
        data.data.forEach((adv, index) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="px-6 py-4">${index + 1}</td>
            <td class="px-6 py-4">${adv.title}</td>
            <td class="px-6 py-4 text-gray-600">${adv.desc.substring(0, 60)}${adv.desc.length > 60 ? "..." : ""}</td>
            <td class="px-6 py-4">${adv.sort}</td>
            <td class="px-6 py-4 text-sm font-medium">
              <button class="text-blue-600 hover:text-blue-800 mr-3" onclick="editAdv(${adv.id})">
                <i class="fa-solid fa-edit mr-1"></i>编辑
              </button>
              <button class="text-red-600 hover:text-red-800" onclick="deleteAdv(${adv.id})">
                <i class="fa-solid fa-trash mr-1"></i>删除
              </button>
            </td>`;
          tableBody.appendChild(tr);
        });
      } else {
        total.textContent = "0";
        tableBody.innerHTML = `
          <tr><td colspan="5" class="px-6 py-10 text-center text-gray-500">暂无数据</td></tr>`;
      }
    })
    .catch(() => {
      tableBody.innerHTML = `
        <tr><td colspan="5" class="px-6 py-10 text-center text-red-500">加载失败，请检查网络</td></tr>`;
    });
}

// ========== 5. 新增按钮 ==========
function initAddAdvBtn() {
  const addBtn = document.getElementById("addAdvBtn");
  addBtn.addEventListener("click", () => {
    currentOperation = "add";
    openAdvModal("新增优势");
  });
}

// ========== 6. 打开Modal ==========
function openAdvModal(title) {
  let modal = document.getElementById("advModal");
  if (!modal) {
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <div id="advModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 hidden">
        <div class="bg-white rounded-xl p-6 w-full max-w-2xl modal">
          <div class="flex justify-between items-center mb-4">
            <h3 id="modalTitle" class="text-xl font-bold">${title}</h3>
            <button id="closeModalBtn" class="text-gray-500 hover:text-gray-700">
              <i class="fa-solid fa-times text-xl"></i>
            </button>
          </div>

          <form id="advForm" class="space-y-4">
            <input type="hidden" id="advId" name="id" />

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">标题 <span class="text-red-500">*</span></label>
              <input type="text" id="advTitle" name="title" required class="w-full px-4 py-2 border border-gray-300 rounded-lg">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">描述 <span class="text-red-500">*</span></label>
              <textarea id="advDesc" name="desc" rows="4" required class="w-full px-4 py-2 border border-gray-300 rounded-lg"></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">排序</label>
              <input type="number" id="advSort" name="sort" value="0" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
            </div>

            <div class="flex justify-end space-x-3 pt-4 border-t">
              <button type="button" id="cancelBtn" class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">取消</button>
              <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">保存</button>
            </div>
          </form>
        </div>
      </div>`
    );
    modal = document.getElementById("advModal");
  }
  modal.classList.remove("hidden");
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("advForm").reset();
  initModalClose();
}

// ========== 7. 关闭Modal ==========
function initModalClose() {
  const modal = document.getElementById("advModal");
  const closeBtn = document.getElementById("closeModalBtn");
  if (closeBtn)
    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  if (modal)
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
}

// ========== 8. 取消按钮 ==========
function initCancelBtn() {
  document.addEventListener("click", (e) => {
    if (e.target.id === "cancelBtn") {
      document.getElementById("advModal").classList.add("hidden");
    }
  });
}

// ========== 9. 编辑优势 ==========
function editAdv(id) {
  const token = localStorage.getItem("yd_sports_admin_token");
  currentOperation = "edit";

  fetch(`${API_BASE_URL}/advantage/detail/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        const adv = data.data;
        openAdvModal("编辑优势");
        document.getElementById("advId").value = adv.id;
        document.getElementById("advTitle").value = adv.title;
        document.getElementById("advDesc").value = adv.desc;
        document.getElementById("advSort").value = adv.sort;
      } else {
        alert("加载失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，加载详情失败"));
}

// ========== 10. 提交保存 ==========
function initAdvFormSubmit() {
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "advForm") return;
    e.preventDefault();

    const token = localStorage.getItem("yd_sports_admin_token");
    const id = document.getElementById("advId").value;

    const advData = {
      title: document.getElementById("advTitle").value,
      desc: document.getElementById("advDesc").value,
      sort: document.getElementById("advSort").value,
    };

    const url =
      currentOperation === "add"
        ? `${API_BASE_URL}/advantage/add`
        : `${API_BASE_URL}/advantage/edit/${id}`;
    const method = currentOperation === "add" ? "POST" : "PUT";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(advData),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === 200) {
          alert("保存成功！");
          document.getElementById("advModal").classList.add("hidden");
          loadAdvList();
        } else {
          alert("保存失败：" + data.msg);
        }
      })
      .catch(() => alert("网络错误，请稍后重试"));
  });
}

// ========== 11. 删除优势 ==========
function deleteAdv(id) {
  if (!confirm("确认删除该优势？")) return;
  const token = localStorage.getItem("yd_sports_admin_token");

  fetch(`${API_BASE_URL}/advantage/delete/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        alert("删除成功！");
        loadAdvList();
      } else {
        alert("删除失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，删除失败"));
}
