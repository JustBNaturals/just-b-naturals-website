// A moderation prompt, not a public notice or unauthenticated approval link.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function reviewApprovalEmail(row,names,recipient='justbnaturalss@gmail.com'){
  const name=names[row.product_id]||'General experience';
  const preview=(row.quote_en||row.quote_fr||'').trim().slice(0,350);
  return {
    to:recipient,toName:'Just B Natural',
    subject:'New customer review — approval required',
    htmlContent:`<div style="max-width:620px;margin:auto;font-family:Arial,sans-serif;color:#173329"><h1 style="font-size:24px">A customer left a review</h1><p>It is waiting for your approval and is not visible on the website yet.</p><p><strong>From:</strong> ${esc(row.author)}<br><strong>Rating:</strong> ${esc(row.rating)}/5 stars<br><strong>Product:</strong> ${esc(name)}</p><blockquote style="border-left:3px solid #c99879;padding:0 14px;white-space:pre-wrap">${esc(preview)}${(row.quote_en||row.quote_fr||'').length>350?'…':''}</blockquote><p><a href="https://justbnatural.ca/inventory.html#review-manager" style="display:inline-block;background:#294b3b;color:#fff;text-decoration:none;padding:14px 20px;border-radius:5px">Review and approve</a></p><p>Sign in to the inventory manager to approve, publish or reject the review. Customer photos are available only in the secure manager.</p></div>`
  };
}
