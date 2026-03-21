<template>
    <div class="layout-container">
        <div class="layout">
            <div class="header">
                MRO商城
            </div>
            <div class="routes-container">
                <div class="route" :class="{ active: isActive(item.path) }" v-for="(item, index) in routeItems" :key="index" @click="$router.push(item.path)">
                    {{ item.name }}
                </div>
            </div>
            <div class="bottom" @click="logout">退出登录</div>
        </div>
        <div class="view">
            <router-view></router-view>
        </div>
    </div>
</template>

<script setup>
    import { useRouter } from 'vue-router';
    import { ElMessage } from 'element-plus';
    const router = useRouter()

    const routeItems = [{
        name: '主页',
        path: '/dashboard'
    }, {
        name: '商城',
        path: '/product'
    }, {
        name: '订单管理',
        path: '/order'
    }, {
        name: '购物车',
        path: '/cart'
    },  {
        name: '账号管理',
        path: '/me'
    }, ]

    const isActive = (path) => {
        return router.currentRoute.value.path === path
    }

    const logout = () => {
        localStorage.clear()
        ElMessage.success('退出登录成功')
        router.push('/login')
    }
</script>

<style scoped>
    .layout-container {
        display: flex;
        flex-direction: row;
        height: 100vh;
    }

    .layout {
        width: 150px;
        height: 100%;
        background: #999fdd;
        display: flex;
        flex-direction: column;
    }

    .header {
        font-size: 20px;
        padding-top: 20px;
        text-align: center;
        font-weight: bold;
        margin: 0 auto;
    }

    .routes-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-top: 20px;
    }

    .route {
        color: white;
        width: 100%;
        height: 50px;
        text-align: center;
        line-height: 50px;
        cursor: pointer;
    }

    .active {
        background: #a166ea;
    }

    .bottom {
        color: white;
        font-weight: bold;
        text-align: center;
        margin: 0 auto;
        margin-top: auto;
        margin-bottom: 20px;
        cursor: pointer;
        padding: 5px 10px;
        border: #a166ea80 solid 2px;
        border-radius: 10px;
    }

    .view {
        flex: 1;
        height: 100%;
        overflow: auto;

        -ms-overflow-style: none;
        scrollbar-width: none;
    }

    .view::-webkit-scrollbar {
        display: none;
    }
</style>