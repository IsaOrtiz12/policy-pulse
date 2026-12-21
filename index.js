const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Connect to Supabas e
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/index.html', { root: __dirname });
});

// get recent documents from the fed register
app.get('/api/documents', async (req, res) => {
  console.log('Getting documents from the Federal Register');

  const { search, agency, type, since } = req.query;
  const params = new URLSearchParams();
  params.append('per_page', '20');
  params.append('order', 'newest');

  const fields = [
    'title',
    'agencies',
    'type',
    'publication_date',
    'abstract',
    'document_number',
    'html_url',
  ];
  fields.forEach((field) => params.append('fields[]', field));

  // only add the filters the user actually filled in
  if (search) params.append('conditions[term]', search);
  if (agency) params.append('conditions[agencies][]', agency);
  if (type) params.append('conditions[type][]', type);
  if (since) params.append('conditions[publication_date][gte]', since);

  try {
    const response = await fetch(
      `https://www.federalregister.gov/api/v1/documents.json?${params.toString()}`
    );
    const data = await response.json();

    // keep only the fields Policy Pulse needs meow
    const documents = (data.results || []).map((doc) => {
      const firstAgency = doc.agencies && doc.agencies.length > 0 ? doc.agencies[0] : {};
      return {
        document_number: doc.document_number,
        title: doc.title,
        agency: firstAgency.name || firstAgency.raw_name || 'Unknown agency',
        document_type: doc.type,
        publication_date: doc.publication_date,
        abstract: doc.abstract,
        federal_register_url: doc.html_url,
      };
    });

    res.json(documents);
  } catch (error) {
    console.log(`Error: ${error}`);
    res.statusCode = 500;
    res.json({ message: 'Could not get documents from the Federal Register' });
  }
});

// read from the database: get the reading list
app.get('/api/saved', async (req, res) => {
  console.log('Getting the reading list');

  const { data, error } = await supabase
    .from('saved_documents')
    .select()
    .order('date_saved', { ascending: false });

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({ message: 'Could not load the reading list' });
  } else {
    res.json(data);
  }
});

// save a document to the reading list
app.post('/api/saved', async (req, res) => {
  console.log(`Saving document: ${JSON.stringify(req.body)}`);

  const doc = req.body;

  if (!doc.document_number || !doc.title) {
    res.statusCode = 400;
    res.json({ message: 'A document number and title are required' });
    return;
  }

  const { data, error } = await supabase
    .from('saved_documents')
    .insert([
      {
        document_number: doc.document_number,
        title: doc.title,
        agency: doc.agency,
        document_type: doc.document_type,
        publication_date: doc.publication_date,
        federal_register_url: doc.federal_register_url,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    // 23505 = this document_number is already in the table
    if (error.code === '23505') {
      res.statusCode = 409;
      res.json({ message: 'This document is already in your reading list' });
    } else {
      res.statusCode = 500;
      res.json({ message: 'Could not save the document' });
    }
  } else {
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
