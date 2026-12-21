let agencyChart; // keep the chart so can replace it on each search

// turn "2026-12-18" into "Dec 18, 2026"
function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// make element with a class and text
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// fetch call 1: get documents from the fed register 
async function loadDocuments() {
  const params = new URLSearchParams({
    search: document.getElementById('search').value,
    agency: document.getElementById('agency').value,
    type: document.getElementById('type').value,
    since: document.getElementById('since').value,
  });

  const results = document.getElementById('results');
  results.innerHTML = '<p class="muted">Loading documents...</p>';

  try {
    const response = await fetch(`/api/documents?${params.toString()}`);
    const documents = await response.json();

    if (!response.ok) {
      throw new Error(documents.message);
    }

    showDocuments(documents);
    updateChart(documents);
  } catch (error) {
    results.innerHTML = '<p class="muted">Something went wrong loading documents. Please try again.</p>';
    console.log(error);
  }
}

function showDocuments(documents) {
  const results = document.getElementById('results');
  results.innerHTML = '';
  document.getElementById('resultsHeading').textContent = `Results (${documents.length})`;

  if (documents.length === 0) {
    results.innerHTML = '<p class="muted">No documents match those filters. Try a broader search.</p>';
    return;
  }

  documents.forEach((doc) => {
    const card = makeElement('article', 'card');

    card.appendChild(makeElement('p', 'tag', `${doc.agency} · ${doc.document_type}`));
    card.appendChild(makeElement('h3', '', doc.title));
    card.appendChild(makeElement('p', 'date', formatDate(doc.publication_date)));

    if (doc.abstract) {
      const shortAbstract = doc.abstract.length > 200 ? doc.abstract.slice(0, 200) + '...' : doc.abstract;
      card.appendChild(makeElement('p', 'abstract', shortAbstract));
    }

    const buttons = makeElement('div', 'card-buttons');

    const viewLink = makeElement('a', 'button secondary', 'View Original');
    viewLink.href = doc.federal_register_url;
    viewLink.target = '_blank';

    const saveButton = makeElement('button', 'button', 'Save');
    saveButton.addEventListener('click', () => saveDocument(doc));

    buttons.appendChild(viewLink);
    buttons.appendChild(saveButton);
    card.appendChild(buttons);

    results.appendChild(card);
  });
}

// bar chart of how many results came from each agency
function updateChart(documents) {
  const counts = {};
  documents.forEach((doc) => {
    counts[doc.agency] = (counts[doc.agency] || 0) + 1;
  });

  if (agencyChart) {
    agencyChart.destroy();
  }

  agencyChart = new Chart(document.getElementById('agencyChart'), {
    type: 'bar',
    data: {
      labels: Object.keys(counts),
      datasets: [
        {
          label: 'Number of documents',
          data: Object.values(counts),
          backgroundColor: '#2f5d8a',
        },
      ],
    },
    options: {
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
    },
  });
}

// save a document to the reading list 
async function saveDocument(doc) {
  try {
    const response = await fetch('/api/saved', {
      method: 'POST',
      body: JSON.stringify(doc),
      headers: { 'content-type': 'application/json' },
    });
    const result = await response.json();

    if (response.ok) {
      Swal.fire({ icon: 'success', title: 'Saved!', text: 'Added to your reading list.' });
    } else if (response.status === 409) {
      Swal.fire({ icon: 'info', title: 'Already saved', text: result.message });
    } else {
      Swal.fire({ icon: 'error', title: 'Oops', text: result.message });
    }
  } catch (error) {
    Swal.fire({ icon: 'error', title: 'Oops', text: 'Could not save the document.' });
    console.log(error);
  }
}

document.getElementById('filterForm').addEventListener('submit', (event) => {
  event.preventDefault();
  loadDocuments();
});

window.onload = loadDocuments;
