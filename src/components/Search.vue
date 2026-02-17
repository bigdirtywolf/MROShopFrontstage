<template>
    <div class="search-container">
        <input 
            type="text" 
            v-model="inputValue" 
            class="input" 
            :placeholder="placeholder"
            @change="handleChange"
            @keyup.enter="handleSearch"
        >
        <el-icon color="black" @click="handleSearch">
            <Search />
        </el-icon>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'

const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    placeholder: {
        type: String,
        default: '请输入搜索内容'
    },
    immediate: {
        type: Boolean,
        default: false
    },
    debounceDelay: {
        type: Number,
        default: 300
    }
})

const emit = defineEmits([
    'update:modelValue',
    'search',
    'change'
])

const inputValue = ref(props.modelValue)
let debounceTimer = null

watch(() => props.modelValue, (newValue) => {
    inputValue.value = newValue
})

watch(inputValue, (newValue) => {
    emit('update:modelValue', newValue)

    if (props.immediate) {
        if (debounceTimer) clearTimeout(debounceTimer)
        debounceTimer = setTimeout(() => {
            emit('search', newValue)
        }, props.debounceDelay)
    }
})

const handleSearch = () => {
    if (debounceTimer) {
        clearTimeout(debounceTimer)
        debounceTimer = null
    }
    emit('search', inputValue.value)
}

const handleChange = () => {
    emit('change', inputValue.value)
}
</script>

<style scoped>
.search-container {
    display: flex;
    flex-direction: row;
    align-items: center;
    border-radius: 5px;
    border: 1px solid #e5e8ec;
    padding: 5px;
    gap: 5px;
}

.input {
    border: none;
    background: none;
    outline: none;
    flex: 1;
    min-width: 0;
}

.el-icon {
    cursor: pointer;
    transition: opacity 0.3s;
}

.el-icon:hover {
    opacity: 0.7;
}
</style>