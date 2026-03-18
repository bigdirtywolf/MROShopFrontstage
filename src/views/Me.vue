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
                <div class="item-title">地址</div>
                <el-button @click="showAddressDialog = true">编辑地址</el-button>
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

        <el-dialog v-model="showAddressDialog" width="1000" title="我的地址">
            <div class="address-dialog-container">
                <div class="address-add-container">
                    <div class="address-add-title">添加地址：</div>
                    <el-cascader v-model="addressAddForm.region" :options="regionList"></el-cascader>
                    <div class="address-add-input">
                        <el-input placeholder="请填写详细地址" v-model="addressAddForm.details"></el-input>
                    </div>
                    <div class="address-add-input">
                        <el-input placeholder="请填写联系人" v-model="addressAddForm.receiver"></el-input>
                    </div>
                    <div class="address-add-input">
                        <el-input placeholder="请填写手机号" v-model="addressAddForm.phone"></el-input>
                    </div>
                    <el-button @click="addAddress">添加</el-button>
                </div>
                <div class="address-list">
                    <div class="address-details" v-for="item in addressList" :key="item.id">
                        <div class="address-left">
                            <div class="address-region">
                                {{ item.provinceName + ' ' + item.cityName + ' ' + item.districtName + ' ' + item.details }}
                            </div>

                            <div class="address-details-mid">
                                <div class="address-receiver">
                                    {{ item.receiver }}
                                </div>
                                <div class="address-phone">
                                    {{ item.phone }}
                                </div>
                            </div>
                        </div>

                        <div class="address-right">
                            <div class="address-default">
                                <div v-if="!item.is_default">设为默认：</div>
                                <el-checkbox v-if="!item.is_default" @change="(value) => changeDefaultAddress(item.id, value)"></el-checkbox>
                                <el-tag v-else>默认</el-tag>
                            </div>

                            <div class="address-details-bottom">
                                <el-button type="primary" size="small" @click="openEditAddress(item)">编辑</el-button>
                                <el-button type="danger" size="small" @click="deleteAddress(item.id)">删除</el-button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </el-dialog>

        <el-drawer v-model="showEditAddress" @close="closeEditAddress" title="编辑地址" :size="'25%'">
            <div class="address-drawer-container">
                <div class="address-drawer-item">
                    <div class="address-drawer-title">城市：</div>
                    <div class="address-edit-input">
                        <el-cascader v-model="editAddressDetails.region" :options="regionList"></el-cascader>
                    </div>
                </div>
                <div class="address-drawer-item">
                    <div class="address-drawer-title">详细地址：</div>
                    <div class="address-edit-input">
                        <el-input placeholder="请填写详细地址" v-model="editAddressDetails.details"></el-input>
                    </div>
                </div>
                <div class="address-drawer-item">
                    <div class="address-drawer-title">联系人：</div>
                    <div class="address-edit-input">
                        <el-input placeholder="请填写联系人" v-model="editAddressDetails.receiver"></el-input>
                    </div>
                </div>
                <div class="address-drawer-item">
                    <div class="address-drawer-title">联系电话：</div>
                    <div class="address-edit-input">
                        <el-input placeholder="请填写联系人" v-model="editAddressDetails.phone"></el-input>
                    </div>
                </div>
                <el-button @click="submitEdit" type="primary">更新</el-button>
            </div>
        </el-drawer>
    </div>
</template>

<script setup>
    import { ref, onMounted, reactive } from 'vue'
    import api from '@/utils/api'
    import ImageUpload from '@/components/ImageUpload.vue'
    import { ElMessage } from 'element-plus'
    import { useRouter } from 'vue-router'

    const router = useRouter()

    const showChargeDialog = ref(false)
    const charge = ref(0)

    const user = ref({})
    const addressAddForm = reactive({
        region: undefined,
        details: undefined,
        receiver: undefined,
        phone: undefined,
    })
    const regionList = ref({})

    const showAddressDialog = ref(false)
    const addressList = ref([])

    const showEditAddress = ref(false)
    const editAddressDetails = ref({})

    const getUserInfo = async() => {
        try {
            const response = await api.auth.me()
            if(response.data.success) {
                user.value = response.data.data
            } else {
                ElMessage.error(response.data.message || '获取用户信息失败')
            }
        } catch(error) {
            ElMessage.error('获取用户信息失败')
            console.log(error)
        }
    }

    const getRegionList = async() => {
        try {
            const response = await api.address.getRegionList()
            if(response.data.success) {
                regionList.value = response.data.data
            } else {
                ElMessage.error(response.data.message || '获取城市数据失败')
            }
        } catch(error) {
            ElMessage.error('获取城市数据失败')
            console.log(error)
        }
    }

    const getAddressList = async() => {
        try {
            const response = await api.address.getAddressList()
            if(response.data.success) {
                addressList.value = response.data.data
            } else {
                ElMessage.error(response.data.message || '获取用户地址列表失败')
            }
        } catch(error) {
            ElMessage.error('获取用户地址列表失败')
            console.log(error)
        }
    }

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

    const addAddress = async() => {
        if(!addressAddForm.region || !addressAddForm.details || !addressAddForm.receiver || !addressAddForm.phone) {
            ElMessage.warning('重要信息不能为空')
            return
        }

        try {
            const response = await api.address.addAddress(addressAddForm)
            if(response.data.success) {
                ElMessage.success('新增地址成功')
                Object.assign(addressAddForm, {
                    region: undefined,
                    details: undefined,
                    receiver: undefined,
                    phone: undefined,
                })
                getAddressList()
            } else {
                ElMessage.error(response.data.message || '新增地址失败')
            }
        } catch(error) {
            ElMessage.error('新增地址失败')
            console.log(error)
        }
    }

    const changeDefaultAddress = async(id, value) => {
        try {
            const response = await api.address.defaultAddress(id, {
                value,
            })
            if(response.data.success) {
                ElMessage.success('默认地址设置成功')
                getAddressList()
            } else {
                ElMessage.error(response.data.message || '默认地址设置失败')
            }
        } catch(error) {
            ElMessage.error('默认地址设置失败')
            console.log(error)
        }
    }

    const deleteAddress = async(id) => {
        try {
            const response = await api.address.deleteAddress(id)
            if(response.data.success) {
                ElMessage.success('删除地址成功')
                getAddressList()
            } else {
                ElMessage.error(response.data.message || '删除地址失败')
            }
        } catch(error) {
            ElMessage.error('删除地址失败')
            console.log(error)
        }
    }

    const openEditAddress = (item) => {
        showEditAddress.value = true
        editAddressDetails.value = {
            ...item,
            region: [item.provinceId, item.cityId, item.districtId]
        }
    }

    const closeEditAddress = () => {
        showEditAddress.value = false
        editAddressDetails.value = {}
    }

    const submitEdit = async() => {
        if(!editAddressDetails.value.region || !editAddressDetails.value.details || !editAddressDetails.value.receiver || !editAddressDetails.value.phone) {
            ElMessage.warning('重要信息不能为空')
            return
        }
        try {
            const response = await api.address.updateAddress(editAddressDetails.value)
            if(response.data.success) {
                ElMessage.success('地址更新成功')
                getAddressList()
                closeEditAddress()
            } else {
                ElMessage.error(response.data.message || '更新失败')
            }
        } catch(error) {
            ElMessage.error('更新失败')
            console.log(error)
        }
    }

    const logout = () => {
        localStorage.clear()
        ElMessage.success('退出登录成功')
        router.push('/login')
    }

    onMounted(() => {
        getUserInfo()
        getRegionList()
        getAddressList()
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

    .address-dialog-container {
        display: flex;
        flex-direction: column;
    }

    .address-add-container {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
    }

    .address-add-input {
        width: 150px;
    }

    .address-list {
        display: flex;
        flex-direction: column;
        gap: 15px;
        margin-top: 25px;
    }

    .address-details {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
    }

    .address-left {
        display: grid;
        grid-template-columns: repeat(2, 300px);
        align-items: center;
    }

    .address-details-mid {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 5px;
        text-align: center;
    }

    .address-right  {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 25px;
    }

    .address-default {
        display: flex;
        flex-direction: row;
        align-items: center;
    }

    .address-drawer-container {
        display: flex;
        flex-direction: column;
        gap: 25px;
    }

    .address-drawer-item {
        display: flex;
        flex-direction: row;
        align-items: center;
    }

    .address-drawer-title {
        width: 25%;
        color: black;
    }

    .address-edit-input {
        width: 60%;
    }
</style>