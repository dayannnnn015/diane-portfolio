// Sample content. It only appears while src/config.js is empty.
const picture = (label, a, b, c, w = 800, h = 1000) =>
  'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="${a}"/><circle cx="400" cy="400" r="150" fill="${b}"/><path d="M110 1000c0-230 130-370 290-370s290 140 290 370z" fill="${b}"/><text x="400" y="930" font-family="sans-serif" font-size="38" fill="${c}" text-anchor="middle">${label}</text></svg>`)

const certificate = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1414" viewBox="0 0 1000 707"><rect width="1000" height="707" fill="#fff"/><rect x="30" y="30" width="940" height="647" fill="none" stroke="#3E5C76" stroke-width="6"/><g font-family="sans-serif" text-anchor="middle" fill="#0D1321"><text x="500" y="250" font-size="58" font-weight="700">Sample certificate</text><text x="500" y="350" font-size="26">This placeholder shows how yours will enlarge</text><text x="500" y="560" font-size="13">Small print stays readable at full size</text></g></svg>')

export function demoContent() {
  const pdf = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 58>>stream
BT /F1 24 Tf 72 700 Td (Sample resume placeholder) Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>`
  return {
    settings: {
      name: 'Diane Kaye Ancheta',
      headline: 'Your role or course goes here',
      about: 'A short introduction goes here. Two or three sentences about what you do, what you enjoy making and what you are looking for next.',
      email: 'you@example.com', links: [{ kind: 'phone', label: 'Contact number', url: '0900 000 0000' }, { kind: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/' }, { kind: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/' }, { kind: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/' }, { kind: 'github', label: 'GitHub', url: 'https://github.com/' }], texts: { details: [{ label: 'School', value: 'Your school' }, { label: 'Course', value: 'Your course' }, { label: 'Skills', value: 'React, Supabase, Tableau, Excel' }] },
      theme: 'navy', default_mode: 'light',
      resume_path: URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' })) + '#pdf',
    },
    photos: [
      { id: 'a', image_path: picture('Your photo 1', '#748CAB', '#3E5C76', '#F0EBD8'), caption: 'Sample caption for the first photo' },
      { id: 'b', image_path: picture('Your photo 2', '#3E5C76', '#748CAB', '#0D1321'), caption: 'Sample caption for the second photo' },
      { id: 'c', image_path: picture('Your photo 3', '#F0EBD8', '#748CAB', '#0D1321'), caption: '' },
      { id: 'd', image_path: picture('Your photo 4', '#748CAB', '#F0EBD8', '#0D1321'), caption: 'Sample caption for the fourth photo' },
    ],
    projects: ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'].map((n, i) => ({
      id: 'p' + i, title: `${n} project`, description: 'One or two sentences about what this project does and your part in it.',
      url: `https://project${i + 1}.example.com/`, tags: i % 2 ? 'Design' : 'React, Supabase', image_path: '', published: i !== 3,
    })),
    certificates: [
      { id: 'c1', title: 'Sample certificate', issuer: 'Name of the organization', year: '2026', file_path: certificate },
      { id: 'c2', title: 'Another certificate', issuer: 'Name of the organization', year: '2025', file_path: '' },
    ],
  }
}
