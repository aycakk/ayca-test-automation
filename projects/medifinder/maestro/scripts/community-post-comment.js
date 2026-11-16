// Picks test data for the deep-link flows from the test backend (apiv3) at run
// time, since people can delete posts and comments there (TC-BILDIRIM-006):
//   output.postId: a "Gönderi" post (post_type "post") with a top-level
//     comment, the newest such post among the latest 50.
//   output.commentId, output.commentText: that comment's id and its body as a
//     regex for selectors (Maestro matches text as a regex).
//   output.practitionerUsername, output.practitionerName: a practitioner who
//     wrote one of those posts or comments, for a medifinder://users/<username>
//     link and the name its profile shows.
// Plain GETs with the readiness check's user agent; nothing is written.
var BASE = 'https://apiv3.medifinder.com/api';
var HEADERS = { headers: { 'User-Agent': 'MediFinder-QA-readiness-check' } };

function get(path) {
  var response = http.get(BASE + path, HEADERS);
  if (!response.ok) {
    throw new Error('Test sunucusu ' + path + ' için ' + response.status + ' döndü');
  }
  return json(response.body);
}

function pattern(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function practitioner(author) {
  return author && author.profile_type === 'practitioner' && author.username && author.name ? author : null;
}

var posts = get('/community/posts/?page_size=50').data;
var doctor = null;
for (var i = 0; i < posts.length && !output.postId; i++) {
  var post = posts[i];
  doctor = doctor || practitioner(post.author);
  if (post.post_type !== 'post' || !(post.comment_count > 0)) continue;
  var comments = get('/community/posts/' + post.id + '/comments/').results || [];
  for (var j = 0; j < comments.length; j++) {
    var comment = comments[j];
    doctor = doctor || practitioner(comment.author);
    var body = (comment.body || '').trim();
    // One line of letters is enough to find the comment on screen.
    if (comment.parent_comment == null && body && body.indexOf('\n') < 0 && body.length <= 80) {
      output.postId = String(post.id);
      output.commentId = String(comment.id);
      output.commentText = pattern(body);
      break;
    }
  }
}
if (!output.postId) {
  throw new Error('Test sunucusunda yorumlu bir "Gönderi" bulunamadı (son 50 gönderi)');
}
if (!doctor) {
  throw new Error('Test sunucusunun son gönderilerinde hekim yazar bulunamadı');
}
output.practitionerUsername = doctor.username;
output.practitionerName = pattern(doctor.name);
