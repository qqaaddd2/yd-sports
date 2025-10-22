// ========== 基础配置 ==========
const API_BASE_URL = "http://aliyun.jianghao.xyz:3001/api";
let currentOperation = "add"; // 当前操作类型：add/edit

document.addEventListener("DOMContentLoaded", () => {
  validateLoginStatus();
  loadAdminInfo();
  initSidebarToggle();
  initLogout();
  loadCoachList();
  initAddCoachBtn();
  initModalClose();
  initCancelBtn();
  initCoachFormSubmit();
  initDeleteConfirm();
});

// ========== 1. 验证登录状态 ==========
function validateLoginStatus() {
  const token = localStorage.getItem("yd_sports_admin_token");
  if (!token) {
    window.location.href = "login.html";
  }
}

// ========== 2. 加载管理员信息 ==========
function loadAdminInfo() {
  const adminInfoStr = localStorage.getItem("yd_sports_admin_info");
  if (adminInfoStr) {
    const adminInfo = JSON.parse(adminInfoStr);
    console.log("当前管理员：", adminInfo.username);
  }
}

// ========== 3. 侧边栏折叠 ==========
function initSidebarToggle() {
  const toggleBtn = document.getElementById("toggleSidebar");
  const sidebar = document.getElementById("sidebar");
  toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("sidebar-collapsed");
  });
}

// ========== 4. 退出登录 ==========
function initLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  logoutBtn.addEventListener("click", () => {
    if (confirm("确定退出登录？")) {
      localStorage.removeItem("yd_sports_admin_token");
      localStorage.removeItem("yd_sports_admin_info");
      window.location.href = "login.html";
    }
  });
}

// ========== 5. 加载教练列表 ==========
function loadCoachList() {
  const token = localStorage.getItem("yd_sports_admin_token");
  const tableBody = document.getElementById("coachTableBody");
  const coachTotal = document.getElementById("coachTotal");

  fetch(`${API_BASE_URL}/coach/list`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200 && data.data.length > 0) {
        coachTotal.textContent = data.data.length;
        tableBody.innerHTML = "";
        data.data.forEach((coach) => {
          const statusText = coach.is_show ? "启用" : "禁用";
          const statusClass = coach.is_show
            ? "bg-green-100 text-green-700"
            : "bg-gray-100 text-gray-700";

          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="px-6 py-4">
              <div class="w-12 h-12 rounded-full overflow-hidden">
                <img src="${coach.avatar}" class="w-full h-full object-cover" alt="头像">
              </div>
            </td>
            <td class="px-6 py-4">${coach.name}</td>
            <td class="px-6 py-4">${coach.title}</td>
            <td class="px-6 py-4">${coach.specialty}</td>
            <td class="px-6 py-4">${coach.sort}</td>
            <td class="px-6 py-4">
              <span class="px-2 py-1 text-xs font-semibold rounded-full ${statusClass}">
                ${statusText}
              </span>
            </td>
            <td class="px-6 py-4 text-sm font-medium">
              <button class="text-blue-600 hover:text-blue-800 mr-3" onclick="editCoach(${coach.id})">
                <i class="fa-solid fa-edit mr-1"></i>编辑
              </button>
              <button class="text-red-600 hover:text-red-800" onclick="showDeleteModal(${coach.id})">
                <i class="fa-solid fa-trash mr-1"></i>删除
              </button>
            </td>`;
          tableBody.appendChild(tr);
        });
      } else {
        coachTotal.textContent = "0";
        tableBody.innerHTML = `
          <tr><td colspan="7" class="px-6 py-10 text-center text-gray-500">暂无教练数据</td></tr>`;
      }
    })
    .catch((err) => {
      console.error("加载教练列表失败：", err);
      tableBody.innerHTML = `
        <tr><td colspan="7" class="px-6 py-10 text-center text-red-500">加载失败，请检查网络</td></tr>`;
    });
}

// ========== 6. 新增按钮 ==========
function initAddCoachBtn() {
  const addBtn = document.getElementById("addCoachBtn");
  addBtn.addEventListener("click", () => {
    currentOperation = "add";
    openCoachModal("新增教练");
  });
}

// ========== 7. 打开Modal ==========
function openCoachModal(title) {
  let modal = document.getElementById("coachModal");
  if (!modal) {
    // 如果未插入Modal结构，动态添加
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <div id="coachModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 hidden">
        <div class="bg-white rounded-xl p-6 w-full max-w-2xl modal">
          <div class="flex justify-between items-center mb-4">
            <h3 id="modalTitle" class="text-xl font-bold">${title}</h3>
            <button id="closeModalBtn" class="text-gray-500 hover:text-gray-700">
              <i class="fa-solid fa-times text-xl"></i>
            </button>
          </div>
          <form id="coachForm" class="space-y-4">
            <input type="hidden" id="coachId" name="id" />
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">姓名 <span class="text-red-500">*</span></label>
                <input type="text" id="coachName" name="name" required class="w-full px-4 py-2 border border-gray-300 rounded-lg">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">职称 <span class="text-red-500">*</span></label>
                <input type="text" id="coachTitle" name="title" required class="w-full px-4 py-2 border border-gray-300 rounded-lg">
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">擅长领域 <span class="text-red-500">*</span></label>
              <input type="text" id="coachSpecialty" name="specialty" required class="w-full px-4 py-2 border border-gray-300 rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">简介</label>
              <textarea id="coachDesc" name="desc" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg"></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">排序</label>
              <input type="number" id="coachSort" name="sort" value="0" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">是否启用</label>
              <select id="coachStatus" name="is_show" class="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="1">启用</option>
                <option value="0">禁用</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">头像上传</label>
              <input type="file" id="coachAvatar" name="avatar" accept="image/*" class="w-full px-2 py-2 border border-gray-300 rounded-lg">
            </div>
            <div class="flex justify-end space-x-3 pt-4 border-t">
              <button type="button" id="cancelBtn" class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">取消</button>
              <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">保存</button>
            </div>
          </form>
        </div>
      </div>`
    );
    modal = document.getElementById("coachModal");
  }

  modal.classList.remove("hidden");
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("coachForm").reset();
  initModalClose();
}

// ========== 8. 关闭Modal ==========
function initModalClose() {
  const modal = document.getElementById("coachModal");
  const closeBtn = document.getElementById("closeModalBtn");
  if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  if (modal) modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}

// ========== 9. 取消按钮 ==========
function initCancelBtn() {
  const cancelBtn = document.getElementById("cancelBtn");
  if (cancelBtn)
    cancelBtn.addEventListener("click", () => {
      document.getElementById("coachModal").classList.add("hidden");
    });
}

// ========== 10. 编辑教练 ==========
function editCoach(id) {
  const token = localStorage.getItem("yd_sports_admin_token");
  currentOperation = "edit";

  fetch(`${API_BASE_URL}/coach/detail/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        const coach = data.data;
        openCoachModal("编辑教练");
        document.getElementById("coachId").value = coach.id;
        document.getElementById("coachName").value = coach.name;
        document.getElementById("coachTitle").value = coach.title;
        document.getElementById("coachSpecialty").value = coach.specialty;
        document.getElementById("coachDesc").value = coach.desc || "";
        document.getElementById("coachSort").value = coach.sort || 0;
        document.getElementById("coachStatus").value = coach.is_show;
      }
    });
}

// ========== 11. 提交保存 ==========
function initCoachFormSubmit() {
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "coachForm") return;
    e.preventDefault();

    const token = localStorage.getItem("yd_sports_admin_token");
    const formData = new FormData(e.target);
    const id = document.getElementById("coachId").value;

    const url =
      currentOperation === "add"
        ? `${API_BASE_URL}/coach/add`
        : `${API_BASE_URL}/coach/edit/${id}`;
    const method = currentOperation === "add" ? "POST" : "PUT";

    fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code === 200) {
          alert("保存成功！");
          document.getElementById("coachModal").classList.add("hidden");
          loadCoachList();
        } else {
          alert("保存失败：" + data.msg);
        }
      })
      .catch(() => alert("网络错误，请稍后重试"));
  });
}

// ========== 12. 删除教练 ==========
function showDeleteModal(id) {
  if (!confirm("确认删除该教练？")) return;
  const token = localStorage.getItem("yd_sports_admin_token");

  fetch(`${API_BASE_URL}/coach/delete/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code === 200) {
        alert("删除成功！");
        loadCoachList();
      } else {
        alert("删除失败：" + data.msg);
      }
    })
    .catch(() => alert("网络错误，删除失败"));
}
