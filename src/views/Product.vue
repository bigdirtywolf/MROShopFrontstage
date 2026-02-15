<template>
    <div class="products-container">
        <div class="search-bar">
            <el-cascader
                v-model="params.category"
                :options="categoryOptions"
                :props="cascaderProps"
                placeholder="分类"
                clearable
                filterable
                style="width: 90px"
                @change="getProducts"
            />
            <div class="cut-line"></div>
            <el-input
                type="text"
                class="search-input"
                v-model="params.search"
                clearable
                :border="false"
                @change="getProducts"
            ></el-input>
            <div class="search-button" @click="getProducts">搜索</div>
        </div>

        <div class="products-list">
            <div class="product-container" v-for="item in productsList" @click="$router.push(`/product-details/${item.id}`)">
                <div class="product-image-container">
                    <img :src="getImageUrl(item.main_image)" alt="" class="product-image">
                </div>
                <div class="product-name">{{ item.name }}</div>
                <div class="product-brand">{{ item.brandName }}</div>
            </div>
        </div>

        <div class="pagination">
            <el-pagination
                size="small"
                v-model:page-size="params.size"
                :page-sizes="[30, 60, 90, 120]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="params.total"
                @size-change="handleProductSizeChange"
                @current-change="handleProductCurrentChange"
            />
        </div>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import api from '../utils/api';
import { getImageUrl } from '../utils/image'

const params = ref({
    page: 1,
    size: 30,
    search: '',
    total: 0,
    category: '',
})
const categoryOptions = ref([])
const cascaderProps = {
    value: 'id',
    label: 'name',
    children: 'children',
    checkStrictly: false,
    emitPath: true,
    multiple: false
}

const productsList = ref([])

const getCategoryList = async() => {
    try {
        const response = await api.product.getCategoryList()
        if(response.data.success) {
            categoryOptions.value = response.data.data
        } else {
            ElMessage.error(response.data.message)
        }
    } catch(error) {
        ElMessage.error('获取商品分类列表失败')
        console.log(error)
    }
}

const getProducts = async() => {
    try {
        const response = await api.product.getProducts(params.value)
        // console.log(params.value)
        // console.log(response)
        productsList.value = response.data.data
        params.value.total = response.data.pagination.total
    } catch(error) {
        ElMessage.error('获取商品失败')
        console.log(error)
    }
}

const handleProductSizeChange = (newSize) => {
    params.value.size = newSize
    params.value.page = 1
    getProducts()
}

const handleProductCurrentChange = (newPage) => {
    params.value.page = newPage
    getProducts()
}

onMounted (() => {
    getProducts()
    getCategoryList()
})
</script>

<style scoped>
.products-container {
    display: flex;
    flex-direction: column;
    padding: 20px;
}

.search-bar {
    width: 80%;
    margin: auto;
    border: 2px solid #ff5000;
    border-radius: 15px;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 5px;
    padding: 5px;
}

.cut-line {
    width: 0px;
    height: 20px;
    border: 1px solid #888;
}

.search-input {
    border: none;
    width: 100%;
    height: 100%;
    outline: none;
    background: transparent;
    font-size: 16px;
    color: #333;
}

.search-input.search-input :deep(.el-input__wrapper) {
    background-color: transparent;
    box-shadow: none;
    border: none;
}

.search-button {
    height: 36px;
    width: 72px;
    background: #ff5000;
    border-radius: 8px;
    border: none;
    color: #fff;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    z-index: 9;
    font-family: PingFangSC-Medium;
    background-image: none;
    outline: none;
    text-align: center;
    line-height: 36px;
}

.products-list {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    align-items: center;
    flex-wrap: wrap;
    margin-top: 20px;
    gap: 20px;
}

.product-container {
    display: flex;
    flex-direction: column;
    gap: 5px;
    border: 1px solid transparent;
    border-radius: 12px;
    height: 250px;
    width: 100%;
    padding: 5px;
    background: #efefefef;
    margin: auto;
    cursor: pointer;
}

.product-image-container {
    display: flex;
    width: 100%;
    height: 200px;
    overflow: hidden;
    border-radius: 10%;
    background: #ffffff88;
}

.product-image {
    width: 100%;
    object-fit: fill;
    margin: auto;
}

.product-name {
    font-weight: 500;
    color: rgba(0, 0, 0, .92);
    font-size: 15px;
}

.product-brand {
    color: #ff5000;
    font-size: 12px;
    font-weight: bold;
}

.pagination {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 20px;
    margin-bottom: 10px;
}

</style>