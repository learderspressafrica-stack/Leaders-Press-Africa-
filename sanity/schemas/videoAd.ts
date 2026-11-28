import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'videoAd',
  title: 'Publicité Vidéo',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Titre / Nom de la campagne',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'active',
      title: 'Activer cette publicité',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'videoFile',
      title: 'Fichier vidéo (MP4)',
      type: 'file',
      options: {
        accept: 'video/mp4,video/webm',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'showBanner',
      title: "Afficher en bannière (page d'accueil)",
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'showFloating',
      title: 'Afficher en lecteur flottant (bas à droite)',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'ctaLabel',
      title: 'Texte du bouton (optionnel)',
      type: 'string',
      initialValue: 'Découvrir',
    }),
    defineField({
      name: 'ctaUrl',
      title: 'Lien de destination (URL)',
      type: 'url',
      validation: (Rule) =>
        Rule.uri({
          scheme: ['http', 'https'],
        }),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      active: 'active',
      showBanner: 'showBanner',
      showFloating: 'showFloating',
    },
    prepare({ title, active, showBanner, showFloating }) {
      const modes = [
        showBanner ? 'Bannière' : null,
        showFloating ? 'Flottant' : null,
      ]
        .filter(Boolean)
        .join(' + ')
      return {
        title: title || 'Publicité vidéo',
        subtitle: `${active ? 'Actif' : 'Inactif'}${modes ? ` • ${modes}` : ''}`,
      }
    },
  },
})
