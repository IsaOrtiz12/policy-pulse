// turn "2026-12-18" into "Dec 18, 2026"
function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// fetch call 3: get the reading list from supabase 
async function loadSavedDocuments() {
  const savedList = document.getElementById('savedList');

  try {
    const response = await fetch('/api/saved');
    const savedDocuments = await response.json();

    if (!response.ok) {
      throw new Error(savedDocuments.message);
    }

    savedList.innerHTML = '';

    if (savedDocuments.length === 0) {
      savedList.innerHTML = '<p class="muted">Nothing saved yet. Head to Explore to find documents.</p>';
      return;
    }

    savedDocuments.forEach((doc) => {
      const card = document.createElement('article');
      card.className = 'card';

      const tag = document.createElement('p');
      tag.className = 'tag';
      tag.textContent = `${doc.agency} · ${doc.document_type}`;

      const title = document.createElement('h3');
      title.textContent = doc.title;

      const date = document.createElement('p');
      date.className = 'date';
      date.textContent = formatDate(doc.publication_date);

      const link = document.createElement('a');
      link.className = 'button secondary';
      link.href = doc.federal_register_url;
      link.target = '_blank';
      link.textContent = 'View Original';

      card.appendChild(tag);
      card.appendChild(title);
      card.appendChild(date);
      card.appendChild(link);
      savedList.appendChild(card);
    });
  } catch (error) {
    savedList.innerHTML = '<p class="muted">Could not load the reading list.</p>';
    console.log(error);
  }
}

window.onload = loadSavedDocuments;
