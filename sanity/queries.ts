import { groq } from 'next-sanity'

// RÃ©cupÃ©rer tous les articles pour la page d'accueil
export const POSTS_QUERY = groq`
  *[_type == "post"] | order(_createdAt desc) {
    _id,
    title,
    slug,
    mainImage,
    excerpt,
    "category": coalesce(category->title, category, categories[0]->title, categories[0]),
    "categorySlug": coalesce(category->slug.current, category, categories[0]->slug.current, categories[0]),
    author->{name}
  }
`

// RÃ©cupÃ©rer un seul article par son slug
export const POST_QUERY = groq`
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    mainImage,
    body,
    publishedAt,
    "category": coalesce(category->title, category, categories[0]->title, categories[0]),
    author->{name, image}
  }
`

// RÃ©cupÃ©rer les articles d'une catÃ©gorie spÃ©cifique
export const POSTS_BY_CATEGORY_QUERY = groq`
  *[_type == "post"] | order(_createdAt desc) {
    _id,
    title,
    slug,
    mainImage,
    excerpt,
    category,
    "categoryTitle": coalesce(category->title, category),
    "categorySlug": coalesce(category->slug.current, category),
    "categoriesList": coalesce(categories[]->slug.current, categories[]->title, categories[], []),
    author->{name}
  }
`
// RÃ©cupÃ©rer les messages actifs du bandeau dÃ©filant (Flash Info)
export const FLASH_INFOS_QUERY = groq`
  *[_type == "flashInfo" && active == true] | order(priority asc, _createdAt desc) {
    _id,
    message,
    link,
    priority
  }
`

// Récupérer les publicités vidéo actives (fichier MP4)
export const VIDEO_ADS_QUERY = groq`
  *[_type == "videoAd" && active == true] | order(_createdAt desc) {
    _id,
    title,
    showBanner,
    showFloating,
    ctaLabel,
    ctaUrl,
    "videoUrl": videoFile.asset->url
  }
`
