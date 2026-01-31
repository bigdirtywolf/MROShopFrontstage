export const getImageUrl = (url) => {
    if(typeof url !== 'string') {
        return url
    }
    if(url.startsWith('/mroshop')) {
        return import.meta.env.VITE_BASE_IMAGE_URL + url
    }

    return url
}