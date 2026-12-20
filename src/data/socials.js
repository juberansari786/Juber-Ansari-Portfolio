// UPDATE YOUR SOCIAL LINKS HERE
export const githubHandle = 'juberansari786'
export const socials = [
  { name: 'GitHub', url: 'https://github.com/' + githubHandle },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/juberansari/' },
  { name: 'LeetCode', url: 'https://leetcode.com/u/juberansari/' },
].filter(({ url }) => {
  try {
    const link = new URL(url)
    return link.protocol === 'https:' && !link.username && !link.password
  } catch { return false }
})
