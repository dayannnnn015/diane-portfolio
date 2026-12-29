// Wording used until the owner types her own on the owner page, under Site text.
export const TEXTS = {
  tab_title: ['Browser tab title', ''],
  projects_button: ['Projects button', 'View projects'],
  resume_button: ['Resume button', 'See resume'],
  about_title: ['About me menu label', 'About me'],
  projects_title: ['Projects heading', 'Projects'],
  more_button: ['See more button', 'See more'],
  less_button: ['See less button', 'See less'],
  certificates_title: ['Certificates heading', 'Certificates'],
  resume_title: ['Resume heading', 'Resume'],
  resume_text: ['Resume description', 'Education, experience and skills in one PDF.'],
  open_button: ['Open resume button', 'Open resume'],
  download_button: ['Download resume button', 'Download'],
  contact_title: ['Contact heading', 'Contact'],
  contact_text: ['Contact message', ''],
  footer: ['Footer', ''],
}
export const textFor = (settings) => (key) => settings.texts?.[key] || TEXTS[key][1]
