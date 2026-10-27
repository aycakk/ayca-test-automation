// Finds a current post with a plain title on the test backend, so deep link
// flows do not depend on fixed ids that may be deleted. MEDIA picks the kind:
// "single" = exactly one image, "mixed" = images and at least one video.
// Sets output.postId and output.postTitle.
const response = http.get('https://apiv3.medifinder.com/api/community/posts/?page_size=100', {
  headers: { 'User-Agent': 'MediFinder-QA-readiness-check' },
});
const posts = json(response.body).data || [];
const plainTitle = p => /^[0-9A-Za-zÇĞİÖŞÜçğıöşü ]{3,40}$/.test(p.title || '');
const mediaTypes = p => (p.media || []).map(m => m.media_type);
const wanted = MEDIA === 'mixed'
  ? p => mediaTypes(p).includes('video') && mediaTypes(p).includes('image')
  : p => mediaTypes(p).length === 1 && mediaTypes(p)[0] === 'image';
const post = posts.find(p => p.post_type === 'post' && plainTitle(p) && wanted(p));
if (!post) {
  throw new Error('No "' + MEDIA + '" post with a plain title on apiv3');
}
output.postId = String(post.id);
output.postTitle = post.title;
