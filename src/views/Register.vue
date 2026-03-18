<template>
    <div class="register-container">
        <div class="register-background">
            <div class="bg-shape shape-1"></div>
            <div class="bg-shape shape-2"></div>
            <div class="bg-shape shape-3"></div>
        </div>

        <div class="register-card">
            <div class="register-header">
                <div class="logo">
                    <h1 class="title">工业品一站式采购平台</h1>
                </div>
                <p class="subtitle">欢迎，请注册您的账户</p >
            </div>

            <el-form
                ref="formRef"
                :model="registerForm"
                :rules="formRules"
                class="register-form"
                @keyup.enter="register"
            >
                <el-form-item prop="username">
                    <el-input
                        v-model="registerForm.username"
                        placeholder="用户名"
                        size="large"
                        prefix-icon="Service"
                        clearable
                    />
                </el-form-item>

                <el-form-item prop="name">
                    <el-input
                        v-model="registerForm.name"
                        placeholder="姓名"
                        size="large"
                        prefix-icon="User"
                        clearable
                    />
                </el-form-item>

                <el-form-item prop="phone">
                    <el-input
                        v-model="registerForm.phone"
                        placeholder="手机号"
                        size="large"
                        prefix-icon="Iphone"
                        clearable
                    />
                </el-form-item>

                <el-form-item prop="password">
                    <el-input
                        v-model="registerForm.password"
                        type="password"
                        placeholder="密码"
                        size="large"
                        prefix-icon="Lock"
                        show-password
                        clearable
                    />
                </el-form-item>

                <el-form-item prop="rePassword">
                    <el-input
                        v-model="registerForm.rePassword"
                        type="password"
                        placeholder="再次输入密码"
                        size="large"
                        prefix-icon="RefreshRight"
                        show-password
                        clearable
                    />
                </el-form-item>
                <el-button
                    type="primary"
                    size="large"
                    class="register-btn"
                    @click="register"
                >
                    注册
                </el-button>
            </el-form>
        </div>
    </div>
</template>

<script setup>
    import { ElMessage } from 'element-plus'
    import { ref, reactive } from 'vue'
    import { useRouter } from 'vue-router'
    import api from '@/utils/api'

    const router = useRouter()
    
    const registerForm = reactive({
        username: '',
        name: '',
        phone: '',
        password: '',
        rePassword: '',
    })
    const formRef = ref(null)
    const formRules = {
        username: [
            { required: true, message: '请输入用户名', trigger: ['blur', 'change'] }
        ],
        name: [
            { required: true, message: '请输入姓名', trigger: ['blur', 'change'] }
        ],
        phone: [
            { required: true, message: '请输入手机号', trigger: ['blur', 'change'] },
            { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: ['blur', 'change'] },
            { min: 11, max: 11, message: '手机号必须为11位数字', trigger: ['blur', 'change'] }
        ],
        password: [
            { required: true, message: '请输入密码', trigger: ['blur', 'change'] },
            { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: ['blur', 'change'] },
            { pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/, message: '密码必须包含字母和数字', trigger: ['blur', 'change'] }
        ],
        rePassword: [
            { required: true, message: '请输入密码', trigger: ['blur', 'change'] },
            { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: ['blur', 'change'] },
            { pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/, message: '密码必须包含字母和数字', trigger: ['blur', 'change'] }
        ]
    }

    const register = async() => {
        try {
            if(registerForm.rePassword !== registerForm.password) {
                ElMessage.warning('密码不一致')
                return
            }
            await formRef.value.validate()

            const response = await api.auth.register(registerForm)
            if(response.data.success) {
                ElMessage.success('注册成功')
                router.push('/login')
            } else {
                ElMessage.error(response.data.message || '注册失败')
            }
        } catch(error) {
            ElMessage.error('注册失败')
            console.log('注册失败：', error)
        }
    }
</script>

<style scoped>
    .register-container {
        position: relative;
        width: 100vw;
        height: 100vh;
        background: linear-gradient(135deg, #a166ea 0%, #999fdd 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    }

    .register-background {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
    }

    .bg-shape {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        animation: float 6s ease-in-out infinite;
    }

    .shape-1 {
        width: 100px;
        height: 100px;
        top: 10%;
        right: 10%;
        animation-delay: 3s;
    }

    .shape-2 {
        width: 200px;
        height: 200px;
        top: 60%;
        right: 10%;
        animation-delay: 5s;
    }

    .shape-3 {
        width: 150px;
        height: 150px;
        bottom: 20%;
        left: 20%;
        animation-delay: 7s;
    }

    @keyframes float {
        0%, 100% {
            transform: translateY(0px) rotate(0deg);
        }
        50% {
            transform: translateY(-20px) rotate(180deg);
        }
    }

    .register-card {
        position: relative;
        width: 400px;
        padding: 40px;
        background: rgba(255, 255, 255, 0.95);
        border-radius: 16px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(10px);
        z-index: 1;
    }

    .register-header {
        text-align: center;
        margin-bottom: 30px;
    }

    .logo {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
    }

    .title {
        font-size: 24px;
        font-weight: 600;
        color: #4b6e91;
        margin: 0;
    }

    .subtitle {
        color: #7f8c8d;
        font-size: 14px;
        margin: 0;
    }

    .register-form {
        margin-bottom: 20px;
    }

    .register-form .el-form-item {
        margin-bottom: 20px;
    }

    .register-btn {
        width: 100%;
        height: 45px;
        font-size: 16px;
        font-weight: 500;
        background: linear-gradient(135deg, #999fdd 0%, #a166ea 100%);
        border: none;
        border-radius: 8px;
        transition: all 0.3s ease;
    }

    .register-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }

    @media (max-width: 480px) {
        .register-card {
            width: 90%;
            padding: 30px 20px;
        }
        
        .title {
            font-size: 20px;
        }
    }

    .register-form :deep(.el-input__wrapper) {
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease;
    }

    .register-form :deep(.el-input__wrapper:hover) {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .register-form :deep(.el-input__wrapper.is-focus) {
        box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
    }
</style>