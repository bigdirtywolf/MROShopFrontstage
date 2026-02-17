<template>
    <div class="me-container">
        <div class="header">
            <div class="title">
                账号管理
            </div>
            <div class="buttons">
                <el-button type="primary" size="small" @click="updateUser">更新</el-button>
                <el-button type="primary" size="small" @click="showChargeDialog = true">充值</el-button>
                <el-button type="danger" size="small" @click="logout">退出登录</el-button>
            </div>
        </div>
        
        <div class="me-form">
            <div class="form-item">
                <div class="item-title">用户类型</div>
                <div class="item-content">
                    {{ user.user_type === 'supplier' ? '供应商' : user.user_type }}
                </div>
            </div>
            <div class="form-item">
                <div class="item-title">用户名</div>
                <div class="item-content">
                    <el-input v-model="user.username" placeholder="暂无用户名"></el-input>
                </div>
            </div>
            <div class="form-item">
                <div class="item-title">账号</div>
                <div class="item-content">
                    <el-input v-model="user.phone" placeholder="暂无手机号"></el-input>
                </div>
            </div>
            <div class="form-item">
                <div class="item-title">姓名</div>
                <div class="item-content">
                    <el-input v-model="user.name" placeholder="暂无姓名"></el-input>
                </div>
            </div>
            <div class="form-item">
                <div class="item-title">密码</div>
                <div class="item-content">
                    <el-input v-model="user.password" placeholder="暂无密码"></el-input>
                </div>
            </div>
            <div class="form-item">
                <div class="item-title">头像</div>
                <div class="item-content">
                    <ImageUpload v-model="user.avatar" />
                </div>
            </div>
        </div>

        <el-dialog v-model="showChargeDialog" width="500" title="充值" @close=" charge = 0">
            <div class="charge-dialog-container">
                <el-input v-model="charge"></el-input>
                <el-button type="primary" @click="submitCharge">充值</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>
    import { ref, onMounted } from 'vue'
    import api from '@/utils/api'
    import ImageUpload from '@/components/ImageUpload.vue'
    import { ElMessage } from 'element-plus'
    import { useRouter } from 'vue-router'

    const router = useRouter()

    const showChargeDialog = ref(false)
    const charge = ref(0)

    const user = ref({})
    const updateUser = async() => {
        if(!user.value.phone || !user.value.name || !user.value.password || ! user.value.avatar) {
            ElMessage.error('重要信息不能为空')
            return
        }

        try {
            const response = await api.auth.update(user.value)
            if(response.data.success) {
                ElMessage.success('更新成功')
                const response = await api.auth.me()
                // console.log(111,response)
                if(response.data.success) {
                    user.value = response.data.data
                    localStorage.setItem('user', JSON.stringify(response.data.data))
                }
            }
        } catch (error) {
            ElMessage.error('更新失败')
            console.log(error)
        }
    }

    const submitCharge = async() => {
        if(!charge.value || isNaN(Number(charge.value))) {
            ElMessage.error('请输入有效数字')
            return
        }
        try {
            const response = await api.auth.charge({
                userId: JSON.parse(localStorage.getItem('user')).id, 
                coin: Number(charge.value),
            })
            if(response.data.success) {
                ElMessage.success('充值成功')
            } else {
                ElMessage.error(response.data.message || '充值失败')
            }
        } catch(error) {
            ElMessage.error('充值失败')
            console.log(error)
        } finally {
            showChargeDialog.value = false
            charge.value = 0
        }
    }

    const logout = () => {
        localStorage.removeItem('user')
        ElMessage.success('退出登录成功')
        router.push('/login')
    }

    onMounted(() => {
        user.value = JSON.parse(localStorage.getItem('user'))
    })
</script>

<style scoped>
    .me-container {
        padding: 20px;
    }

    .header {
        display: flex;
        flex-direction: row;
        align-items: end;
    }
    
    .title {
        font-size: 30px;
        font-weight: bold;
        color: black;
    }

    .buttons {
        margin-left: auto;
    }

    .me-form {
        display: flex;
        flex-direction: column;
    }

    .form-item {
        display: flex;
        flex-direction: row;
        margin-top: 20px;
        gap: 40px;
    }

    .item-title,
    .item-content {
        font-size: 15px;
        color: black;
    }

    .item-title {
        width: 80px;
        text-align: left;
    }

    .item-content{
        width: 160px;
    }

    .charge-dialog-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 50px;
    }
</style>