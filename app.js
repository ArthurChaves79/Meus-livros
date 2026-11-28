const STORAGE_KEY = 'meusLivros.books';

const STATUS_LABEL = {
  'quero ler': 'Quero ler',
  lendo: 'Lendo',
  lido: 'Lido',
};

const STATUS_CLASS = {
  'quero ler': 'quero-ler',
  lendo: 'lendo',
  lido: 'lido',
};

const FORMATO_LABEL = {
  fisico: '📚 Físico',
  'kindle-proprio': '📱 Kindle (comprado)',
  'kindle-unlimited': '📱 Kindle Unlimited',
  logos: '💻 Logos Bible',
};

const bookList = document.getElementById('book-list');
const emptyState = document.getElementById('empty-state');
const tabs = document.querySelectorAll('.tab');
const searchInput = document.getElementById('search-input');
const locationFiltersEl = document.getElementById('location-filters');
const dialog = document.getElementById('book-dialog');
const form = document.getElementById('book-form');
const dialogTitle = document.getElementById('dialog-title');
const tituloInput = document.getElementById('titulo');
const autorInput = document.getElementById('autor');
const formatoSelect = document.getElementById('formato');
const locationGroupEl = document.getElementById('location-group');
const digitalLinkGroupEl = document.getElementById('digital-link-group');
const linkDigitalInput = document.getElementById('link-digital');
const linkDigitalOpenBtn = document.getElementById('link-digital-open-btn');
const formatoFiltersEl = document.getElementById('formato-filters');
const localizacaoInput = document.getElementById('localizacao');
const emprestadoInput = document.getElementById('emprestado');
const bookIsbnInput = document.getElementById('book-isbn');
const locationSuggestEl = document.getElementById('location-suggest');
const locationSuggestText = document.getElementById('location-suggest-text');
const locationSuggestBtn = document.getElementById('location-suggest-btn');
const coverInput = document.getElementById('cover-input');
const coverPreviewWrap = document.getElementById('cover-preview-wrap');
const coverPreview = document.getElementById('cover-preview');
const coverRemoveBtn = document.getElementById('cover-remove-btn');
const duplicateWarningEl = document.getElementById('duplicate-warning');
const duplicateWarningText = document.getElementById('duplicate-warning-text');
const generoTagsEl = document.getElementById('genero-tags');
const generoInputEl = document.getElementById('genero-input');
const generoAddBtn = document.getElementById('genero-add-btn');
const generoDatalist = document.getElementById('genero-datalist');
const genreFiltersEl = document.getElementById('genre-filters');
const edicaoInput = document.getElementById('edicao');
const tipoSelect = document.getElementById('tipo');
const livroFieldsEl = document.getElementById('livro-fields');
const livroFields2El = document.getElementById('livro-fields-2');
const livroFields3El = document.getElementById('livro-fields-3');
const artigoFieldsEl = document.getElementById('artigo-fields');
const editoraInput = document.getElementById('editora');
const cidadeInput = document.getElementById('cidade');
const anoInput = document.getElementById('ano');
const valorInput = document.getElementById('valor');
const colecaoInput = document.getElementById('colecao');
const colecaoNumeroInput = document.getElementById('colecao-numero');
const colecaoDatalist = document.getElementById('colecao-datalist');
const possuidoCheckbox = document.getElementById('possuido');
const colecoesBtn = document.getElementById('colecoes-btn');
const colecoesDialog = document.getElementById('colecoes-dialog');
const colecoesListEl = document.getElementById('colecoes-list');
const colecoesCloseBtn = document.getElementById('colecoes-close-btn');
const revistaInput = document.getElementById('revista');
const volumeInput = document.getElementById('volume');
const numeroInput = document.getElementById('numero');
const paginasInput = document.getElementById('paginas');
const doiInput = document.getElementById('doi');
const referencePreview = document.getElementById('reference-preview');
const referenceCopyBtn = document.getElementById('reference-copy-btn');
const statusSelect = document.getElementById('status');
const ratingField = document.getElementById('rating-field');
const starPicker = document.getElementById('star-picker');
const stars = starPicker.querySelectorAll('.star');
const idInput = document.getElementById('book-id');
const deleteBtn = document.getElementById('delete-btn');
const cancelBtn = document.getElementById('cancel-btn');
const addBtn = document.getElementById('add-btn');
const emptyAddBtn = document.getElementById('empty-add-btn');

const scanBtn = document.getElementById('scan-btn');
const scanDialog = document.getElementById('scan-dialog');
const scanVideo = document.getElementById('scan-video');
const scanCancelBtn = document.getElementById('scan-cancel-btn');
const scanHint = document.getElementById('scan-hint');
const isbnInput = document.getElementById('isbn-input');
const isbnLookupBtn = document.getElementById('isbn-lookup-btn');

const backupBtn = document.getElementById('backup-btn');
const backupDialog = document.getElementById('backup-dialog');
const backupCloseBtn = document.getElementById('backup-close-btn');
const exportBtn = document.getElementById('export-btn');
const importInput = document.getElementById('import-input');

const loanToggleBtn = document.getElementById('loan-toggle-btn');

const statsBtn = document.getElementById('stats-btn');
const statsDialog = document.getElementById('stats-dialog');
const statsCloseBtn = document.getElementById('stats-close-btn');
const statsGrid = document.getElementById('stats-grid');

const sortSelect = document.getElementById('sort-select');

const backupReminderEl = document.getElementById('backup-reminder');
const backupReminderExportBtn = document.getElementById('backup-reminder-export-btn');
const backupReminderDismissBtn = document.getElementById('backup-reminder-dismiss-btn');

let currentFilter = 'todos';
let currentSearch = '';
let currentLocation = null;
let currentGenre = null;
let currentFormato = null;
let currentOnlyLoaned = false;
let currentSort = 'titulo';

// undefined = nada mudou nesta edição; null = capa removida; string = nova capa (data URL)
let pendingCoverDataUrl;
let pendingGeneros = [];

function loadBooks() {
  try {
    const books = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return books.map((b) => ({
      ...b,
      generos: Array.isArray(b.generos)
        ? b.generos
        : (b.genero ? b.genero.split(',').map((g) => g.trim()).filter(Boolean) : []),
      formato: b.formato || 'fisico',
      possuido: b.possuido !== false,
    }));
  } catch {
    return [];
  }
}

function saveBooks(books) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function setRating(value) {
  starPicker.dataset.value = String(value);
  stars.forEach((star) => {
    star.classList.toggle('filled', Number(star.dataset.value) <= value);
  });
}

function updateTipoVisibility() {
  const isArtigo = tipoSelect.value === 'artigo';
  livroFieldsEl.hidden = isArtigo;
  livroFields2El.hidden = isArtigo;
  livroFields3El.hidden = isArtigo;
  artigoFieldsEl.hidden = !isArtigo;
}

function updateFormatoVisibility() {
  const isFisico = formatoSelect.value === 'fisico';
  locationGroupEl.hidden = !isFisico;
  digitalLinkGroupEl.hidden = isFisico;
}

formatoSelect.addEventListener('change', () => {
  updateFormatoVisibility();
  updateReferencePreview();
});

linkDigitalOpenBtn.addEventListener('click', () => {
  const url = linkDigitalInput.value.trim();
  if (!url) {
    alert('Cole o link do livro no campo acima antes de abrir.');
    return;
  }
  window.open(url, '_blank', 'noopener');
});

function openDialog(book) {
  form.reset();
  setRating(0);
  locationSuggestEl.hidden = true;
  duplicateWarningEl.hidden = true;
  pendingCoverDataUrl = undefined;
  coverPreviewWrap.hidden = true;
  coverPreview.src = '';
  pendingGeneros = book ? [...(book.generos || [])] : [];
  renderGeneroTags();
  populateGeneroDatalist();
  populateColecaoDatalist();

  if (book) {
    dialogTitle.textContent = book.tipo === 'artigo' ? 'Editar artigo' : 'Editar livro';
    idInput.value = book.id;
    bookIsbnInput.value = book.isbn || '';
    tipoSelect.value = book.tipo || 'livro';
    tituloInput.value = book.titulo;
    autorInput.value = book.autor || '';
    colecaoInput.value = book.colecao || '';
    colecaoNumeroInput.value = book.colecaoNumero || '';
    possuidoCheckbox.checked = book.possuido !== false;
    edicaoInput.value = book.edicao || '';
    editoraInput.value = book.editora || '';
    cidadeInput.value = book.cidade || '';
    anoInput.value = book.ano || '';
    valorInput.value = typeof book.valor === 'number' ? book.valor : '';
    revistaInput.value = book.revista || '';
    volumeInput.value = book.volume || '';
    numeroInput.value = book.numero || '';
    paginasInput.value = book.paginas || '';
    doiInput.value = book.doi || '';
    formatoSelect.value = book.formato || 'fisico';
    localizacaoInput.value = book.localizacao || '';
    linkDigitalInput.value = book.linkDigital || '';
    emprestadoInput.value = book.emprestadoPara || '';
    statusSelect.value = book.status;
    setRating(book.nota || 0);
    deleteBtn.hidden = false;
    if (book.capaCustom) {
      coverPreview.src = book.capaCustom;
      coverPreviewWrap.hidden = false;
    }
  } else {
    dialogTitle.textContent = 'Adicionar livro';
    idInput.value = '';
    bookIsbnInput.value = '';
    tipoSelect.value = 'livro';
    colecaoInput.value = '';
    colecaoNumeroInput.value = '';
    possuidoCheckbox.checked = true;
    formatoSelect.value = 'fisico';
    localizacaoInput.value = '';
    linkDigitalInput.value = '';
    emprestadoInput.value = '';
    statusSelect.value = 'quero ler';
    deleteBtn.hidden = true;
  }

  updateTipoVisibility();
  updateFormatoVisibility();
  ratingField.hidden = statusSelect.value !== 'lido';
  updateReferencePreview();
  dialog.showModal();
  tituloInput.focus();
}

function closeDialog() {
  dialog.close();
}

const SPINE_COUNT = 6;
function spineFor(titulo) {
  let hash = 0;
  for (let i = 0; i < titulo.length; i++) {
    hash = (hash * 31 + titulo.charCodeAt(i)) >>> 0;
  }
  return `var(--spine-${(hash % SPINE_COUNT) + 1})`;
}

function coverUrlFor(book) {
  if (book.capaCustom) return book.capaCustom;
  if (book.isbn) return `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`;
  return null;
}

function readAndCompressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo não é uma imagem válida'));
      img.onload = () => {
        const maxDim = 320;
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height >= width && height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

coverInput.addEventListener('change', async () => {
  const file = coverInput.files[0];
  if (!file) return;
  try {
    pendingCoverDataUrl = await readAndCompressImage(file);
    coverPreview.src = pendingCoverDataUrl;
    coverPreviewWrap.hidden = false;
  } catch {
    alert('Não foi possível usar essa imagem. Tente outra foto.');
  } finally {
    coverInput.value = '';
  }
});

coverRemoveBtn.addEventListener('click', () => {
  pendingCoverDataUrl = null;
  coverPreview.src = '';
  coverPreviewWrap.hidden = true;
});

// --- Gêneros / categorias (tags) ---

function renderGeneroTags() {
  generoTagsEl.innerHTML = '';
  for (const genero of pendingGeneros) {
    const chip = document.createElement('span');
    chip.className = 'tag-chip';
    const label = document.createElement('span');
    label.textContent = genero;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remover ${genero}`);
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      pendingGeneros = pendingGeneros.filter((g) => g !== genero);
      renderGeneroTags();
    });
    chip.append(label, remove);
    generoTagsEl.appendChild(chip);
  }
}

function addGenero(value) {
  const genero = value.trim();
  if (!genero) return;
  const exists = pendingGeneros.some((g) => g.toLowerCase() === genero.toLowerCase());
  if (!exists) {
    pendingGeneros.push(genero);
    renderGeneroTags();
  }
  generoInputEl.value = '';
}

function populateGeneroDatalist() {
  const seen = new Map(); // key: gênero em minúsculas -> primeira grafia usada
  for (const book of loadBooks()) {
    for (const g of book.generos || []) {
      const key = g.toLowerCase();
      if (!seen.has(key)) seen.set(key, g);
    }
  }
  generoDatalist.innerHTML = '';
  for (const g of [...seen.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))) {
    const option = document.createElement('option');
    option.value = g;
    generoDatalist.appendChild(option);
  }
}

generoAddBtn.addEventListener('click', () => addGenero(generoInputEl.value));

generoInputEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ',') {
    event.preventDefault();
    addGenero(generoInputEl.value);
  }
});

function populateColecaoDatalist() {
  const seen = new Map();
  for (const book of loadBooks()) {
    if (!book.colecao) continue;
    const key = book.colecao.toLowerCase();
    if (!seen.has(key)) seen.set(key, book.colecao);
  }
  colecaoDatalist.innerHTML = '';
  for (const nome of [...seen.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))) {
    const option = document.createElement('option');
    option.value = nome;
    colecaoDatalist.appendChild(option);
  }
}

function suggestLocationForAuthor(autor) {
  locationSuggestEl.hidden = true;
  if (idInput.value) return; // só sugere para livro novo, não ao editar
  if (!autor) return;
  if (localizacaoInput.value.trim()) return; // já preenchido, não atrapalha

  const books = loadBooks();
  const match = books.find(
    (b) => b.localizacao && b.autor && b.autor.trim().toLowerCase() === autor.trim().toLowerCase()
  );
  if (!match) return;

  locationSuggestText.textContent = `💡 "${match.titulo}", do mesmo autor, está em "${match.localizacao}".`;
  locationSuggestEl.dataset.location = match.localizacao;
  locationSuggestEl.hidden = false;
}

locationSuggestBtn.addEventListener('click', () => {
  localizacaoInput.value = locationSuggestEl.dataset.location || '';
  locationSuggestEl.hidden = true;
});

function checkDuplicate() {
  duplicateWarningEl.hidden = true;
  if (idInput.value) return; // não avisa ao editar o próprio livro

  const titulo = tituloInput.value.trim();
  const autor = autorInput.value.trim();
  const isbn = bookIsbnInput.value.trim();
  const doi = doiInput.value.trim();
  if (!titulo && !isbn && !doi) return;

  const books = loadBooks();
  const match = books.find((b) => {
    if (isbn && b.isbn && b.isbn === isbn) return true;
    if (doi && b.doi && b.doi === doi) return true;
    if (!titulo) return false;
    const mesmoTitulo = b.titulo.trim().toLowerCase() === titulo.toLowerCase();
    const mesmoAutor = !autor || !b.autor || b.autor.trim().toLowerCase() === autor.toLowerCase();
    return mesmoTitulo && mesmoAutor;
  });
  if (!match) return;

  duplicateWarningText.textContent = `⚠️ Você já tem "${match.titulo}" cadastrado (${STATUS_LABEL[match.status]}). Salvar mesmo assim vai criar um segundo registro.`;
  duplicateWarningEl.hidden = false;
}

tituloInput.addEventListener('input', checkDuplicate);
autorInput.addEventListener('input', checkDuplicate);

// --- Referência bibliográfica (ABNT) ---

function invertName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return fullName.toUpperCase();
  const surname = parts[parts.length - 1];
  const rest = parts.slice(0, -1).join(' ');
  return `${surname.toUpperCase()}, ${rest}`;
}

function formatAuthorsABNT(autorRaw) {
  if (!autorRaw) return '';
  return autorRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(invertName)
    .join('; ');
}

function generateReference() {
  const titulo = tituloInput.value.trim();
  if (!titulo) return '';

  const autor = formatAuthorsABNT(autorInput.value.trim());
  const ano = anoInput.value.trim();

  if (tipoSelect.value === 'artigo') {
    const revista = revistaInput.value.trim();
    const volume = volumeInput.value.trim();
    const numero = numeroInput.value.trim();
    const paginas = paginasInput.value.trim();
    const doi = doiInput.value.trim();

    const parts = [];
    if (autor) parts.push(`${autor}.`);
    parts.push(`${titulo}.`);

    if (revista) {
      let periodico = revista;
      const details = [];
      if (volume) details.push(`v. ${volume}`);
      if (numero) details.push(`n. ${numero}`);
      if (paginas) details.push(`p. ${paginas}`);
      if (details.length) periodico += `, ${details.join(', ')}`;
      if (ano) periodico += `, ${ano}`;
      parts.push(`${periodico}.`);
    } else if (ano) {
      parts.push(`${ano}.`);
    }

    let text = parts.join(' ');
    if (doi) text += ` DOI: ${doi}.`;
    return text;
  }

  const edicao = edicaoInput.value.trim();
  const cidade = cidadeInput.value.trim();
  const editora = editoraInput.value.trim();

  const parts = [];
  if (autor) parts.push(`${autor}.`);
  parts.push(`${titulo}.`);
  if (edicao) parts.push(`${edicao}.`);

  let localEditora = '';
  if (cidade && editora) localEditora = `${cidade}: ${editora}`;
  else localEditora = cidade || editora;

  if (localEditora && ano) parts.push(`${localEditora}, ${ano}.`);
  else if (localEditora) parts.push(`${localEditora}.`);
  else if (ano) parts.push(`${ano}.`);

  if (formatoSelect.value === 'kindle-proprio' || formatoSelect.value === 'kindle-unlimited') {
    parts.push('E-book (Kindle).');
  } else if (formatoSelect.value === 'logos') {
    parts.push('Recurso eletrônico (Logos Bible Software).');
  }

  return parts.join(' ');
}

function updateReferencePreview() {
  const text = generateReference();
  referencePreview.textContent = text || 'Preencha os dados para ver a referência.';
}

[
  tituloInput, autorInput, anoInput, edicaoInput, cidadeInput, editoraInput,
  revistaInput, volumeInput, numeroInput, paginasInput, doiInput,
].forEach((el) => el.addEventListener('input', updateReferencePreview));

tipoSelect.addEventListener('change', () => {
  updateTipoVisibility();
  updateReferencePreview();
});

referenceCopyBtn.addEventListener('click', async () => {
  const text = generateReference();
  if (!text) {
    alert('Preencha ao menos o título para gerar a referência.');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    const original = referenceCopyBtn.textContent;
    referenceCopyBtn.textContent = '✅ Copiado!';
    setTimeout(() => {
      referenceCopyBtn.textContent = original;
    }, 1500);
  } catch {
    alert('Não foi possível copiar automaticamente. Selecione o texto acima e copie manualmente.');
  }
});

autorInput.addEventListener('input', () => {
  suggestLocationForAuthor(autorInput.value);
});

function renderLocationFilters(allBooks) {
  const counts = new Map();
  for (const book of allBooks) {
    if (!book.localizacao) continue;
    counts.set(book.localizacao, (counts.get(book.localizacao) || 0) + 1);
  }

  const locations = [...counts.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  locationFiltersEl.innerHTML = '';
  locationFiltersEl.hidden = locations.length === 0;

  for (const loc of locations) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'location-chip' + (currentLocation === loc ? ' active' : '');
    chip.textContent = `📍 ${loc} (${counts.get(loc)})`;
    chip.addEventListener('click', () => {
      currentLocation = currentLocation === loc ? null : loc;
      render();
    });
    locationFiltersEl.appendChild(chip);
  }

  const loanedCount = allBooks.filter((b) => b.emprestadoPara).length;
  loanToggleBtn.hidden = loanedCount === 0 && !currentOnlyLoaned;
  loanToggleBtn.textContent = `📤 Emprestados (${loanedCount})`;
  loanToggleBtn.classList.toggle('active', currentOnlyLoaned);
}

function renderGenreFilters(allBooks) {
  const counts = new Map(); // key: gênero em minúsculas -> { label, count }
  for (const book of allBooks) {
    for (const genero of book.generos || []) {
      const key = genero.toLowerCase();
      if (!counts.has(key)) counts.set(key, { label: genero, count: 0 });
      counts.get(key).count++;
    }
  }

  const entries = [...counts.values()].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  genreFiltersEl.innerHTML = '';
  genreFiltersEl.hidden = entries.length === 0;

  for (const { label, count } of entries) {
    const active = !!currentGenre && currentGenre.toLowerCase() === label.toLowerCase();
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'location-chip' + (active ? ' active' : '');
    chip.textContent = `🏷️ ${label} (${count})`;
    chip.addEventListener('click', () => {
      currentGenre = active ? null : label;
      render();
    });
    genreFiltersEl.appendChild(chip);
  }
}

function renderFormatoFilters(allBooks) {
  const counts = new Map();
  for (const book of allBooks) {
    if (book.tipo === 'artigo') continue;
    const formato = book.formato || 'fisico';
    counts.set(formato, (counts.get(formato) || 0) + 1);
  }

  const formatoOrder = ['fisico', 'kindle-proprio', 'kindle-unlimited', 'logos'];
  formatoFiltersEl.innerHTML = '';
  formatoFiltersEl.hidden = counts.size <= 1;

  for (const formato of formatoOrder) {
    if (!counts.has(formato)) continue;
    const active = currentFormato === formato;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'location-chip' + (active ? ' active' : '');
    chip.textContent = `${FORMATO_LABEL[formato]} (${counts.get(formato)})`;
    chip.addEventListener('click', () => {
      currentFormato = active ? null : formato;
      render();
    });
    formatoFiltersEl.appendChild(chip);
  }
}

function render() {
  const books = loadBooks().filter((b) => b.possuido !== false);
  renderLocationFilters(books);
  renderGenreFilters(books);
  renderFormatoFilters(books);
  updateBackupReminder(books);

  const search = currentSearch.trim().toLowerCase();
  const visible = books
    .filter((b) => currentFilter === 'todos' || b.status === currentFilter)
    .filter((b) => !currentLocation || b.localizacao === currentLocation)
    .filter((b) => !currentGenre || (b.generos || []).some((g) => g.toLowerCase() === currentGenre.toLowerCase()))
    .filter((b) => !currentFormato || (b.formato || 'fisico') === currentFormato)
    .filter((b) => !currentOnlyLoaned || b.emprestadoPara)
    .filter((b) => {
      if (!search) return true;
      return (
        b.titulo.toLowerCase().includes(search) ||
        (b.autor || '').toLowerCase().includes(search) ||
        (b.localizacao || '').toLowerCase().includes(search) ||
        (b.emprestadoPara || '').toLowerCase().includes(search) ||
        (b.generos || []).some((g) => g.toLowerCase().includes(search)) ||
        (b.colecao || '').toLowerCase().includes(search) ||
        (b.edicao || '').toLowerCase().includes(search) ||
        (b.revista || '').toLowerCase().includes(search) ||
        (b.doi || '').toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      if (currentSort === 'recentes') return new Date(b.criadoEm) - new Date(a.criadoEm);
      if (currentSort === 'autor') {
        return (
          (a.autor || '').localeCompare(b.autor || '', 'pt-BR') ||
          a.titulo.localeCompare(b.titulo, 'pt-BR')
        );
      }
      return a.titulo.localeCompare(b.titulo, 'pt-BR');
    });

  bookList.innerHTML = '';
  emptyState.hidden = books.length > 0;

  if (books.length > 0 && visible.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = 'Nenhum livro encontrado.';
    bookList.appendChild(li);
    return;
  }

  for (const book of visible) {
    const li = document.createElement('li');
    li.className = 'book-card';
    li.dataset.id = book.id;
    li.style.setProperty('--spine', spineFor(book.titulo));

    const fallbackIcon = book.tipo === 'artigo' ? '📄' : '📖';
    const cover = document.createElement('div');
    cover.className = 'book-cover';
    const coverUrl = coverUrlFor(book);
    if (coverUrl) {
      const img = document.createElement('img');
      img.src = coverUrl;
      img.alt = '';
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        img.remove();
        const fallback = document.createElement('span');
        fallback.className = 'cover-fallback';
        fallback.textContent = fallbackIcon;
        cover.appendChild(fallback);
      });
      cover.appendChild(img);
    } else {
      const fallback = document.createElement('span');
      fallback.className = 'cover-fallback';
      fallback.textContent = fallbackIcon;
      cover.appendChild(fallback);
    }

    const info = document.createElement('div');
    info.className = 'book-info';

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = book.titulo;

    const author = document.createElement('div');
    author.className = 'author';
    author.textContent = book.edicao
      ? `${book.autor || 'Autor desconhecido'} · ${book.edicao}`
      : book.autor || 'Autor desconhecido';

    const meta = document.createElement('div');
    meta.className = 'meta';

    if (book.tipo === 'artigo') {
      const tipoBadge = document.createElement('span');
      tipoBadge.className = 'badge';
      tipoBadge.textContent = '📄 Artigo';
      meta.appendChild(tipoBadge);
    }

    if (book.formato && book.formato !== 'fisico') {
      const formatoBadge = document.createElement('span');
      formatoBadge.className = 'badge';
      formatoBadge.textContent = FORMATO_LABEL[book.formato] || book.formato;
      meta.appendChild(formatoBadge);
    }

    const badge = document.createElement('span');
    badge.className = `badge ${STATUS_CLASS[book.status]}`;
    badge.textContent = STATUS_LABEL[book.status];
    meta.appendChild(badge);

    if (book.status === 'lido' && book.nota) {
      const starsEl = document.createElement('span');
      starsEl.className = 'stars-readonly';
      starsEl.textContent = '★'.repeat(book.nota) + '☆'.repeat(5 - book.nota);
      meta.appendChild(starsEl);
    }

    info.append(title, author, meta);

    if (book.colecao) {
      const colecao = document.createElement('div');
      colecao.className = 'colecao-tag';
      colecao.textContent = book.colecaoNumero
        ? `📚 ${book.colecao} #${book.colecaoNumero}`
        : `📚 ${book.colecao}`;
      info.appendChild(colecao);
    }

    if (book.generos && book.generos.length > 0) {
      const genres = document.createElement('div');
      genres.className = 'genre-tags';
      for (const genero of book.generos) {
        const tag = document.createElement('span');
        tag.className = 'genre-tag';
        tag.textContent = `🏷️ ${genero}`;
        genres.appendChild(tag);
      }
      info.appendChild(genres);
    }

    if (book.localizacao) {
      const loc = document.createElement('div');
      loc.className = 'location-tag';
      loc.textContent = `📍 ${book.localizacao}`;
      info.appendChild(loc);
    }

    if (book.emprestadoPara) {
      const loan = document.createElement('div');
      loan.className = 'loan-tag';
      loan.textContent = `📤 Emprestado para ${book.emprestadoPara}`;
      info.appendChild(loan);
    }

    if (book.linkDigital) {
      const link = document.createElement('a');
      link.className = 'digital-link';
      link.href = book.linkDigital;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = '🔗 Abrir livro';
      link.addEventListener('click', (event) => event.stopPropagation());
      info.appendChild(link);
    }

    li.append(cover, info);
    li.addEventListener('click', () => openDialog(book));
    bookList.appendChild(li);
  }
}

function renderColecoes() {
  const groups = new Map(); // nome em minúsculas -> { label, items }
  for (const book of loadBooks()) {
    if (!book.colecao) continue;
    const key = book.colecao.toLowerCase();
    if (!groups.has(key)) groups.set(key, { label: book.colecao, items: [] });
    groups.get(key).items.push(book);
  }

  colecoesListEl.innerHTML = '';

  if (groups.size === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Nenhuma coleção cadastrada ainda. Ao adicionar um livro, preencha o campo "Coleção / Série" para agrupar os volumes aqui.';
    colecoesListEl.appendChild(empty);
    return;
  }

  const sortedGroups = [...groups.values()].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));

  for (const group of sortedGroups) {
    const items = [...group.items].sort((a, b) => {
      const na = parseFloat(a.colecaoNumero);
      const nb = parseFloat(b.colecaoNumero);
      const aValid = !Number.isNaN(na);
      const bValid = !Number.isNaN(nb);
      if (aValid && bValid && na !== nb) return na - nb;
      if (aValid !== bValid) return aValid ? -1 : 1;
      return (
        (a.colecaoNumero || '').localeCompare(b.colecaoNumero || '', 'pt-BR') ||
        a.titulo.localeCompare(b.titulo, 'pt-BR')
      );
    });

    const ownedCount = items.filter((b) => b.possuido !== false).length;

    const groupEl = document.createElement('div');
    groupEl.className = 'colecao-group';

    const header = document.createElement('div');
    header.className = 'colecao-header';
    const title = document.createElement('span');
    title.textContent = group.label;
    const progress = document.createElement('span');
    progress.className = 'colecao-progress';
    progress.textContent = `${ownedCount} de ${items.length}`;
    header.append(title, progress);
    groupEl.appendChild(header);

    const itemsEl = document.createElement('div');
    itemsEl.className = 'colecao-items';
    for (const book of items) {
      const owned = book.possuido !== false;
      const itemBtn = document.createElement('button');
      itemBtn.type = 'button';
      itemBtn.className = 'colecao-item' + (owned ? '' : ' missing');
      const num = document.createElement('span');
      num.className = 'colecao-item-num';
      num.textContent = book.colecaoNumero || '—';
      const label = document.createElement('span');
      label.textContent = `${owned ? '✅' : '⬜'} ${book.titulo}`;
      itemBtn.append(num, label);
      itemBtn.addEventListener('click', () => {
        colecoesDialog.close();
        openDialog(book);
      });
      itemsEl.appendChild(itemBtn);
    }
    groupEl.appendChild(itemsEl);
    colecoesListEl.appendChild(groupEl);
  }
}

colecoesBtn.addEventListener('click', () => {
  renderColecoes();
  colecoesDialog.showModal();
});
colecoesCloseBtn.addEventListener('click', () => colecoesDialog.close());
colecoesDialog.addEventListener('click', (event) => {
  if (event.target === colecoesDialog) colecoesDialog.close();
});

statusSelect.addEventListener('change', () => {
  ratingField.hidden = statusSelect.value !== 'lido';
});

stars.forEach((star) => {
  star.addEventListener('click', () => setRating(Number(star.dataset.value)));
});

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    currentFilter = tab.dataset.filter;
    render();
  });
});

searchInput.addEventListener('input', () => {
  currentSearch = searchInput.value;
  render();
});

loanToggleBtn.addEventListener('click', () => {
  currentOnlyLoaned = !currentOnlyLoaned;
  render();
});

sortSelect.addEventListener('change', () => {
  currentSort = sortSelect.value;
  render();
});

addBtn.addEventListener('click', () => openDialog(null));
emptyAddBtn.addEventListener('click', () => openDialog(null));
cancelBtn.addEventListener('click', closeDialog);

deleteBtn.addEventListener('click', () => {
  const id = idInput.value;
  if (!id) return;
  const books = loadBooks().filter((b) => b.id !== id);
  saveBooks(books);
  closeDialog();
  render();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const titulo = tituloInput.value.trim();
  if (!titulo) return;

  const books = loadBooks();
  const id = idInput.value;
  const status = statusSelect.value;
  const nota = status === 'lido' ? Number(starPicker.dataset.value) || null : null;
  const formato = formatoSelect.value;
  const localizacao = formato === 'fisico' ? (localizacaoInput.value.trim() || null) : null;
  const linkDigital = formato !== 'fisico' ? (linkDigitalInput.value.trim() || null) : null;
  const emprestadoPara = emprestadoInput.value.trim() || null;
  const isbn = bookIsbnInput.value.trim() || null;
  if (generoInputEl.value.trim()) addGenero(generoInputEl.value);
  const generos = [...pendingGeneros];
  const edicao = edicaoInput.value.trim() || null;
  const tipo = tipoSelect.value;
  const editora = editoraInput.value.trim() || null;
  const cidade = cidadeInput.value.trim() || null;
  const ano = anoInput.value.trim() || null;
  const valor = valorInput.value.trim() !== '' ? Number(valorInput.value) : null;
  const colecao = colecaoInput.value.trim() || null;
  const colecaoNumero = colecaoNumeroInput.value.trim() || null;
  const possuido = possuidoCheckbox.checked;
  const revista = revistaInput.value.trim() || null;
  const volume = volumeInput.value.trim() || null;
  const numero = numeroInput.value.trim() || null;
  const paginas = paginasInput.value.trim() || null;
  const doi = doiInput.value.trim() || null;
  const now = new Date().toISOString();

  if (id) {
    const existing = books.find((b) => b.id === id);
    existing.titulo = titulo;
    existing.autor = autorInput.value.trim();
    existing.localizacao = localizacao;
    existing.formato = formato;
    existing.linkDigital = linkDigital;
    existing.generos = generos;
    delete existing.genero;
    existing.edicao = edicao;
    existing.tipo = tipo;
    existing.editora = editora;
    existing.cidade = cidade;
    existing.ano = ano;
    existing.valor = valor;
    existing.colecao = colecao;
    existing.colecaoNumero = colecaoNumero;
    existing.possuido = possuido;
    existing.revista = revista;
    existing.volume = volume;
    existing.numero = numero;
    existing.paginas = paginas;
    existing.doi = doi;
    existing.isbn = existing.isbn || isbn;
    if (pendingCoverDataUrl !== undefined) {
      existing.capaCustom = pendingCoverDataUrl;
    }
    if (existing.status !== 'lido' && status === 'lido') {
      existing.lidoEm = now;
    }
    if (status !== 'lido') {
      existing.lidoEm = null;
    }
    existing.status = status;
    existing.nota = nota;
    if (emprestadoPara && !existing.emprestadoPara) {
      existing.emprestadoEm = now;
    }
    if (!emprestadoPara) {
      existing.emprestadoEm = null;
    }
    existing.emprestadoPara = emprestadoPara;
  } else {
    books.push({
      id: crypto.randomUUID(),
      titulo,
      autor: autorInput.value.trim(),
      localizacao,
      formato,
      linkDigital,
      generos,
      edicao,
      tipo,
      editora,
      cidade,
      ano,
      valor,
      colecao,
      colecaoNumero,
      possuido,
      revista,
      volume,
      numero,
      paginas,
      doi,
      isbn,
      capaCustom: pendingCoverDataUrl || null,
      status,
      nota,
      emprestadoPara,
      emprestadoEm: emprestadoPara ? now : null,
      criadoEm: now,
      lidoEm: status === 'lido' ? now : null,
    });
  }

  saveBooks(books);
  closeDialog();
  render();
});

// --- Leitor de código de barras (ISBN) ---

let scanStream = null;
let scanRAF = null;

async function openScanner() {
  if (!('BarcodeDetector' in window)) {
    alert(
      'Seu navegador não suporta leitura de código de barras pela câmera (comum no Safari). ' +
      'Digite o ISBN do livro no campo "Ou digite o ISBN" e toque em Buscar.'
    );
    return;
  }

  try {
    scanStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
    });
  } catch {
    alert('Não foi possível acessar a câmera. Verifique as permissões do navegador.');
    return;
  }

  scanVideo.srcObject = scanStream;
  scanHint.textContent = 'Aponte a câmera para o código de barras (ISBN) na contracapa do livro.';
  scanDialog.showModal();

  const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] });

  const tick = async () => {
    if (!scanStream) return;
    try {
      const codes = await detector.detect(scanVideo);
      if (codes.length > 0) {
        const isbn = codes[0].rawValue;
        stopScanner();
        await lookupIsbn(isbn);
        return;
      }
    } catch {
      // ignore per-frame detection errors and keep trying
    }
    scanRAF = requestAnimationFrame(tick);
  };
  scanRAF = requestAnimationFrame(tick);
}

function stopScanner() {
  if (scanRAF) cancelAnimationFrame(scanRAF);
  scanRAF = null;
  if (scanStream) {
    scanStream.getTracks().forEach((track) => track.stop());
    scanStream = null;
  }
  scanVideo.srcObject = null;
  if (scanDialog.open) scanDialog.close();
}

async function fetchComTentativas(url, tentativas = 3, esperaMs = 700) {
  let ultimoErro;
  for (let i = 0; i < tentativas; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (err) {
      ultimoErro = err;
      if (i < tentativas - 1) await new Promise((r) => setTimeout(r, esperaMs));
    }
  }
  throw ultimoErro;
}

async function lookupIsbnOpenLibrary(isbn) {
  const res = await fetchComTentativas(
    `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
  );
  const data = await res.json();
  return data[`ISBN:${isbn}`] || null;
}

async function lookupIsbnGoogleBooks(isbn) {
  const res = await fetchComTentativas(
    `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`
  );
  const data = await res.json();
  const item = (data.items || [])[0];
  const v = item && item.volumeInfo;
  if (!v || !v.title) return null;

  let cover = v.imageLinks && (v.imageLinks.thumbnail || v.imageLinks.smallThumbnail);
  if (cover) cover = cover.replace(/^http:\/\//, 'https://');

  return {
    title: v.subtitle ? `${v.title}: ${v.subtitle}` : v.title,
    authors: (v.authors || []).map((name) => ({ name })),
    publishers: v.publisher ? [{ name: v.publisher }] : [],
    publish_date: v.publishedDate || '',
    subjects: (v.categories || []).map((name) => ({ name })),
    cover: cover || null,
  };
}

async function lookupIsbn(isbn) {
  tituloInput.value = 'Buscando informações do livro...';
  let info = null;
  let algumaFonteRespondeu = false;
  let fonteSecundaria = false;

  try {
    info = await lookupIsbnOpenLibrary(isbn);
    algumaFonteRespondeu = true;
  } catch {
    // tenta a fonte secundária abaixo
  }

  if (!info) {
    try {
      info = await lookupIsbnGoogleBooks(isbn);
      algumaFonteRespondeu = true;
      fonteSecundaria = !!info;
    } catch {
      // nenhuma fonte encontrou
    }
  }

  if (info) {
    tituloInput.value = info.title || '';
    autorInput.value = (info.authors || []).map((a) => a.name).join(', ');
    bookIsbnInput.value = isbn;
    if (pendingGeneros.length === 0 && info.subjects) {
      for (const s of info.subjects.slice(0, 3)) addGenero(s.name);
    }
    if (!edicaoInput.value.trim() && info.edition_name) {
      edicaoInput.value = info.edition_name;
    }
    if (!editoraInput.value.trim() && info.publishers && info.publishers[0]) {
      editoraInput.value = info.publishers[0].name || '';
    }
    if (!cidadeInput.value.trim() && info.publish_places && info.publish_places[0]) {
      cidadeInput.value = info.publish_places[0].name || '';
    }
    if (!anoInput.value.trim() && info.publish_date) {
      const anoMatch = info.publish_date.match(/\d{4}/);
      if (anoMatch) anoInput.value = anoMatch[0];
    }
    if (fonteSecundaria && info.cover && pendingCoverDataUrl === undefined && coverPreviewWrap.hidden) {
      pendingCoverDataUrl = info.cover;
      coverPreview.src = info.cover;
      coverPreviewWrap.hidden = false;
    }
    suggestLocationForAuthor(autorInput.value);
    updateReferencePreview();
    checkDuplicate();
  } else if (algumaFonteRespondeu) {
    tituloInput.value = '';
    alert('Não encontramos esse livro automaticamente. Preencha os dados manualmente.');
  } else {
    tituloInput.value = '';
    alert('Não foi possível buscar os dados do livro. Verifique sua conexão e preencha manualmente.');
  }
  tituloInput.focus();
}

scanBtn.addEventListener('click', openScanner);
scanCancelBtn.addEventListener('click', stopScanner);
scanDialog.addEventListener('cancel', stopScanner);

isbnLookupBtn.addEventListener('click', () => {
  const isbn = isbnInput.value.replace(/[^0-9Xx]/g, '');
  if (!isbn) {
    alert('Digite o ISBN do livro (os números embaixo do código de barras).');
    return;
  }
  lookupIsbn(isbn);
});

// --- Backup (exportar / importar) ---

const LAST_BACKUP_KEY = 'meusLivros.lastBackupAt';
const BACKUP_SNOOZE_KEY = 'meusLivros.backupSnoozedUntil';
const BACKUP_REMINDER_DAYS = 14;
const BACKUP_SNOOZE_DAYS = 7;

function markBackedUpNow() {
  localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());
  localStorage.removeItem(BACKUP_SNOOZE_KEY);
}

function updateBackupReminder(books) {
  if (books.length === 0) {
    backupReminderEl.hidden = true;
    return;
  }

  const snoozedUntil = localStorage.getItem(BACKUP_SNOOZE_KEY);
  if (snoozedUntil && new Date(snoozedUntil) > new Date()) {
    backupReminderEl.hidden = true;
    return;
  }

  const lastBackupAt = localStorage.getItem(LAST_BACKUP_KEY);
  const shouldRemind = lastBackupAt
    ? (Date.now() - new Date(lastBackupAt).getTime()) / (1000 * 60 * 60 * 24) >= BACKUP_REMINDER_DAYS
    : books.length >= 3;

  backupReminderEl.hidden = !shouldRemind;
}

function exportBackup() {
  const books = loadBooks();
  const blob = new Blob([JSON.stringify(books, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `meus-livros-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  markBackedUpNow();
}

backupBtn.addEventListener('click', () => backupDialog.showModal());
backupCloseBtn.addEventListener('click', () => backupDialog.close());
backupDialog.addEventListener('click', (event) => {
  if (event.target === backupDialog) backupDialog.close();
});

exportBtn.addEventListener('click', () => {
  exportBackup();
  render();
});

importInput.addEventListener('change', async () => {
  const file = importInput.files[0];
  if (!file) return;

  try {
    const text = await file.text();
    const imported = JSON.parse(text);
    if (!Array.isArray(imported)) throw new Error('formato inválido');

    const current = loadBooks();
    const currentIds = new Set(current.map((b) => b.id));
    let added = 0;

    for (const book of imported) {
      if (book && typeof book.id === 'string' && typeof book.titulo === 'string' && !currentIds.has(book.id)) {
        current.push(book);
        currentIds.add(book.id);
        added++;
      }
    }

    saveBooks(current);
    markBackedUpNow();
    render();
    backupDialog.close();
    alert(added > 0
      ? `Backup importado: ${added} livro(s) adicionados.`
      : 'Nenhum livro novo encontrado nesse backup (já estavam todos cadastrados).');
  } catch {
    alert('Não foi possível importar esse arquivo. Verifique se é um backup válido do Meus Livros.');
  } finally {
    importInput.value = '';
  }
});

backupReminderExportBtn.addEventListener('click', () => {
  exportBackup();
  render();
});

backupReminderDismissBtn.addEventListener('click', () => {
  const snoozeUntil = new Date(Date.now() + BACKUP_SNOOZE_DAYS * 24 * 60 * 60 * 1000);
  localStorage.setItem(BACKUP_SNOOZE_KEY, snoozeUntil.toISOString());
  backupReminderEl.hidden = true;
});

// --- Estatísticas ---

function computeStats(books) {
  const total = books.length;
  const lidos = books.filter((b) => b.status === 'lido');
  const thisYear = new Date().getFullYear();
  const lidosEsteAno = lidos.filter((b) => b.lidoEm && new Date(b.lidoEm).getFullYear() === thisYear).length;
  const emprestados = books.filter((b) => b.emprestadoPara).length;

  const authorCounts = new Map();
  for (const b of books) {
    const autor = (b.autor || '').trim();
    if (!autor) continue;
    authorCounts.set(autor, (authorCounts.get(autor) || 0) + 1);
  }
  let autorTop = '—';
  let autorTopCount = 0;
  for (const [autor, count] of authorCounts) {
    if (count > autorTopCount) {
      autorTop = autor;
      autorTopCount = count;
    }
  }

  const notas = lidos.map((b) => b.nota).filter((n) => typeof n === 'number' && n > 0);
  const notaMedia = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1) : '—';

  const valores = books.map((b) => b.valor).filter((v) => typeof v === 'number' && v > 0);
  const valorTotal = valores.reduce((a, v) => a + v, 0);
  const valorMedio = valores.length ? valorTotal / valores.length : 0;

  return {
    total,
    lidosTotal: lidos.length,
    lidosEsteAno,
    emprestados,
    autorTop,
    autorTopCount,
    notaMedia,
    valorTotal,
    valorMedio,
    valoresCount: valores.length,
  };
}

function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function statItem(value, label, wide) {
  const div = document.createElement('div');
  div.className = 'stat-item' + (wide ? ' stat-wide' : '');
  const v = document.createElement('div');
  v.className = 'stat-value';
  v.textContent = value;
  const l = document.createElement('div');
  l.className = 'stat-label';
  l.textContent = label;
  div.append(v, l);
  return div;
}

function renderStats() {
  const stats = computeStats(loadBooks().filter((b) => b.possuido !== false));
  statsGrid.innerHTML = '';
  statsGrid.append(
    statItem(stats.total, 'Livros na estante'),
    statItem(stats.lidosTotal, 'Lidos no total'),
    statItem(stats.lidosEsteAno, `Lidos em ${new Date().getFullYear()}`),
    statItem(stats.emprestados, 'Emprestados agora'),
    statItem(stats.notaMedia, 'Nota média'),
    statItem(
      stats.autorTopCount > 0 ? `${stats.autorTop} (${stats.autorTopCount})` : '—',
      'Autor mais presente',
      true
    ),
    statItem(stats.valoresCount > 0 ? formatBRL(stats.valorTotal) : '—', 'Valor total da biblioteca'),
    statItem(
      stats.valoresCount > 0
        ? `${formatBRL(stats.valorMedio)} (${stats.valoresCount} livro${stats.valoresCount > 1 ? 's' : ''})`
        : '—',
      'Valor médio por livro',
      true
    )
  );
}

statsBtn.addEventListener('click', () => {
  renderStats();
  statsDialog.showModal();
});
statsCloseBtn.addEventListener('click', () => statsDialog.close());
statsDialog.addEventListener('click', (event) => {
  if (event.target === statsDialog) statsDialog.close();
});

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
