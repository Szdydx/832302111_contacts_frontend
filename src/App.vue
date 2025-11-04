<template>
  <div class="container">
    <h1>通讯录管理系统</h1>
    <button @click="openModal('add')" class="add-btn">添加联系人</button>
    
    <!-- 加载状态 -->
    <div class="loading" v-if="isLoading">加载中...</div>

    <!-- 联系人列表 -->
    <table class="contact-table" v-else>
      <thead>
        <tr><th>ID</th><th>姓名</th><th>手机号</th><th>操作</th></tr>
      </thead>
      <tbody>
        <tr v-for="item in contactList" :key="item.id">
          <td>{{ item.id }}</td>
          <td>{{ item.name }}</td>
          <td>{{ item.phone }}</td>
          <td>
            <button @click="openModal('edit', item)" class="edit-btn">修改</button>
            <button @click="deleteContact(item.id)" class="delete-btn">删除</button>
          </td>
        </tr>
        <tr v-if="contactList.length === 0">
          <td colspan="4" class="empty-msg">暂无联系人，请添加</td>
        </tr>
      </tbody>
    </table>

    <!-- 添加/修改弹窗 -->
    <div class="modal" v-if="isModalShow">
      <div class="modal-content">
        <h2>{{ modalTitle }}</h2>
        <form @submit.prevent="submitForm">
          <div class="form-item">
            <label>姓名：</label>
            <input 
              type="text" 
              v-model="form.name" 
              :required="true" 
              placeholder="请输入姓名"
            />
          </div>
          <div class="form-item">
            <label>手机号：</label>
            <input 
              type="text" 
              v-model="form.phone" 
              :required="true" 
              :pattern="'^1[3-9]\\d{9}$'" 
              placeholder="请输入11位手机号"
            />
            <p class="tip" v-if="form.phone && !phoneReg.test(form.phone)">
              手机号格式不正确（11位数字，以13-19开头）
            </p>
          </div>
          <button type="submit" class="submit-btn">保存</button>
          <button type="button" @click="closeModal" class="cancel-btn">取消</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      contactList: [],
      isModalShow: false,
      modalTitle: '添加联系人',
      form: { name: '', phone: '' },
      isLoading: false, 
      phoneReg: /^1[3-9]\d{9}$/ 
    };
  },
  mounted() {
    this.getContacts();
  },
  methods: {
    getContacts() {
      this.isLoading = true;
      this.$axios.get('/contacts')
        .then(res => {
          if (res.data.code === 200) {
            this.contactList = res.data.data || [];
          } else {
            alert('获取数据失败：' + res.data.msg);
          }
        })
        .catch(err => {
          console.error('请求错误：', err);
          alert('网络错误，请检查后端服务是否启动');
        })
        .finally(() => {
          this.isLoading = false; 
        });
    },

    openModal(type, item) {
      this.isModalShow = true;
      if (type === 'add') {
        this.modalTitle = '添加联系人';
        this.form = { name: '', phone: '' }; // 添加时只包含 name 和 phone
      } else {
        this.modalTitle = '修改联系人';
        this.form = { ...item }; // 修改时复制所有字段，包括 id
      }
      this.$nextTick(() => {
        document.querySelector('input[type="text"]')?.focus();
      });
    },

    closeModal() {
      this.isModalShow = false;
    },

    submitForm() {
      if (!this.form.name.trim()) {
        alert('请输入姓名');
        return;
      }
      if (!this.phoneReg.test(this.form.phone)) {
        alert('请输入正确的手机号');
        return;
      }

      let promise;
      if (this.form.id) {
        // 修改联系人：提交所有字段，包括 id
        promise = this.$axios.put('/contacts', this.form);
      } else {
        // 添加联系人：只提交 name 和 phone，不提交 id
        const { name, phone } = this.form;
        promise = this.$axios.post('/contacts', { name, phone });
      }

      promise
        .then(res => {
          if (res.data.code === 200) {
            alert(res.data.msg);
            this.closeModal();
            this.getContacts(); 
          } else {
            alert('操作失败：' + res.data.msg);
          }
        })
        .catch(err => {
          console.error('提交错误：', err);
          alert('操作失败，请重试');
        });
    },

    deleteContact(id) {
      if (!id) return;
      if (confirm('确定要删除这条记录吗？删除后不可恢复')) {
        this.$axios.delete(`/contacts/${id}`)
          .then(res => {
            if (res.data.code === 200) {
              alert(res.data.msg);
              this.getContacts(); 
            } else {
              alert('删除失败：' + res.data.msg);
            }
          })
          .catch(err => {
            console.error('删除错误：', err);
            alert('删除失败，请重试');
          });
      }
    }
  }
};
</script>

<style scoped>
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.add-btn {
  background: #4CAF50;
  color: white;
  padding: 10px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 20px;
}

.contact-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.contact-table th, .contact-table td {
  border: 1px solid #ddd;
  padding: 12px;
  text-align: left;
}

.contact-table th {
  background-color: #f2f2f2;
}

.edit-btn {
  background: #2196F3;
  color: white;
  padding: 5px 10px;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  margin-right: 5px;
}

.delete-btn {
  background: #f44336;
  color: white;
  padding: 5px 10px;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 5px;
  width: 400px;
}

.form-item {
  margin-bottom: 15px;
}

.form-item label {
  display: inline-block;
  width: 80px;
}

.form-item input {
  padding: 8px;
  width: 250px;
}

.tip {
  color: red;
  font-size: 12px;
  margin: 5px 0 0 80px;
}

.submit-btn, .cancel-btn {
  padding: 8px 15px;
  margin-right: 10px;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}

.submit-btn {
  background: #4CAF50;
  color: white;
}

.cancel-btn {
  background: #ccc;
}

.loading {
  text-align: center;
  padding: 20px;
}

.empty-msg {
  text-align: center;
  color: #888;
}
</style>