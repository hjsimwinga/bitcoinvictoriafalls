'use strict';
const $ = selector => document.querySelector(selector);
const defaultDataset = () => document.body.dataset.dataset || (location.hash === '#meetups' ? 'meetups' : 'education');
const recordYear = row => row.year ? String(row.year) : (row.month || row.date || '').slice(0,4);
let dataset = defaultDataset(), records = [], data;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const fmt = (value, month = value.length === 7) => new Date(value + (month ? '-01' : '') + 'T12:00:00').toLocaleDateString('en-GB', month ? {month:'short',year:'numeric'} : {day:'numeric',month:'short',year:'numeric'});
function updateAcademy(workshops, year = '', area = '', search = '') {
  const matches = workshops
    .filter(row => row.program === 'Trezor Academy' &&
      (!year || recordYear(row) === year) &&
      Object.values(row).join(' ').toLowerCase().includes(search.toLowerCase()));
  if (area && matches.some(row => !row.area)) {
    $('#academy-total').textContent = '—';
    return;
  }
  const total = matches.filter(row => !area || row.area === area)
    .reduce((sum, row) => sum + row.students, 0);
  $('#academy-total').textContent = total.toLocaleString('en-GB');
}
function formatCount(value, estimated) {
  return (estimated ? '≈' : '') + value.toLocaleString('en-GB');
}
function render() {
  const education = dataset === 'education';
  if ($('#academy-metric')) {
    $('#academy-metric').hidden = !education;
    if (education) updateAcademy(data.workshops, $('#year').value, $('#area').value, $('#search').value);
  }
  document.title = (education ? 'Education' : 'Meetups') + ' · Bitcoin Victoria Falls';
  records = (education ? data.cohorts : data.meetups).filter(row =>
    (!$('#year').value || recordYear(row) === $('#year').value) &&
    (!education || !$('#area').value || row.area === $('#area').value) &&
    Object.values(row).join(' ').toLowerCase().includes($('#search').value.toLowerCase())
  );
  const total = records.reduce((sum, row) => sum + (education ? row.graduates : row.attendance), 0);
  $('#record-total').textContent = formatCount(total, records.some(row => row.estimated));
  $('#total-label').textContent = education ? 'Total graduates' : 'Total attendance';
  for (const selector of ['#meetup-count', '#record-count']) if ($(selector)) $(selector).textContent = records.length;
  if ($('#record-count-label')) $('#record-count-label').textContent = education ? 'Completed cohorts' : 'Meetups since 2025';
  if ($('#records-title')) $('#records-title').textContent = education ? 'Education' : 'Meetups';
  if ($('#attendance-note')) $('#attendance-note').hidden = education;
  const chartTitle = (education ? 'Graduates' : 'Attendance') + ' by year';
  if ($('#chart-title')) $('#chart-title').textContent = chartTitle;
  $('#chart').setAttribute('aria-label', chartTitle);
  $('#result-count').textContent = records.length + ' ' + (education ? 'cohorts' : 'meetups') + ' shown';
  const headers = education ? ['Cohort','Cohort month','Area','Venue','Graduates'] : ['Date','Event','Venue','Attendance'];
  $('#table-head').innerHTML = '<tr>' + headers.map(title => '<th scope="col">' + title + '</th>').join('') + '</tr>';
  $('#table-body').innerHTML = records.length ? records.slice().reverse().map(row => {
    const cells = education ? ['#'+row.cohort, row.month ? fmt(row.month,true) : 'Date unconfirmed', row.area, row.venue || '—', row.graduates] : [fmt(row.date), row.theme, row.venue || '—', formatCount(row.attendance, row.estimated)];
    return '<tr>' + cells.map((cell,index) => '<td data-label="' + headers[index] + '">' + esc(cell) + '</td>').join('') + '</tr>';
  }).join('') : '<tr><td colspan="' + headers.length + '">No matching records.</td></tr>';
  const years = [...new Set(records.map(row => recordYear(row)))].sort();
  const totals = years.map(year => records.filter(row => recordYear(row) === year).reduce((sum,row) => sum + (education ? row.graduates : row.attendance),0));
  $('#chart').innerHTML = years.map((year,index) => '<div class="bar"><b>'+formatCount(totals[index], records.some(row => recordYear(row) === year && row.estimated))+'</b><i style="height:'+Math.max(2,totals[index]/Math.max(...totals)*80)+'px"></i><span>'+year+'</span></div>').join('');
}
function download(text, name, type) {
  const url = URL.createObjectURL(new Blob([text],{type}));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}
function selectDataset(id) {
  dataset = id;
  $('#education')?.setAttribute('aria-pressed', id === 'education');
  $('#meetups')?.setAttribute('aria-pressed', id === 'meetups');
  $('#area-label').hidden = id === 'meetups';
  $('#year').value = ''; $('#area').value = ''; $('#search').value = '';
  if (data) render();
}
function latestEducation({ workshops, cohorts, meetups }) {
  const ceremonies = new Map();
  for (const event of meetups) {
    const id = event.graduationCohort ?? Number(event.theme.match(/cohort\s*#?(\d+)\s+graduation/i)?.[1]);
    if (id && event.date > (ceremonies.get(id)?.date || '')) ceremonies.set(id, event);
  }
  const updates = workshops.map(w => ({
    date: w.date || w.month, area: w.area, title: w.name,
    detail: w.students + (w.students === 1 ? ' student attended' : ' students attended')
  }));
  for (const c of cohorts) {
    const ceremony = ceremonies.get(c.cohort);
    const date = ceremony?.date || c.month;
    if (!date) continue;
    let detail = c.graduates + (c.graduates === 1 ? ' graduate' : ' graduates');
    if (ceremony) {
      detail += ' · ' + (ceremony.estimated ? 'About ' : '') + ceremony.attendance + ' attended';
      if (ceremony.venue) detail += ' at ' + ceremony.venue;
    }
    updates.push({ date, area: c.area, title: 'Cohort ' + c.cohort + (ceremony ? ' graduation' : ''), detail });
  }
  return updates.filter(row => row.date).sort((a,b) => b.date.localeCompare(a.date)).slice(0,3);
}
function renderLatestEducation(result) {
  $('#latest-education').innerHTML = latestEducation(result).map((row, index) => {
    const month = new Date(row.date.slice(0,7) + '-01T12:00:00')
      .toLocaleDateString('en-GB', {month:'long', year:'numeric'});
    const label = [month, row.area].filter(Boolean).join(' · ').toUpperCase();
    return '<article class="event-row"><div><small class="' + (index % 2 ? 'orange' : 'cyan') + '">' +
      esc(label) + '</small><h2>' + esc(row.title) + '</h2><p>' + esc(row.detail) + '</p></div></article>';
  }).join('') || '<p>No education updates yet.</p>';
}
function loadData() {
  return fetch('data.json?v=20261217-latest',{cache:'no-store'}).then(response => {
    if (!response.ok) throw Error('Data unavailable');
    return response.json();
  });
}
if (document.body.dataset.page === '0') {
  loadData().then(result => {
    renderLatestEducation(result);
    updateAcademy(result.workshops);
  }).catch(() => {
    $('#latest-education').textContent = 'Education updates could not load. Please refresh the page.';
  });
}
if (document.body.dataset.page === '1') {
  window.addEventListener('hashchange', () => selectDataset(defaultDataset()));
  loadData().then(result => { data = result; selectDataset(defaultDataset()); }).catch(() => {
    $('#load-status').textContent = 'Records could not load. Please reload the page.';
  });
  ['year','area','search'].forEach(id => $('#'+id).addEventListener(id === 'search' ? 'input' : 'change', () => { if (data) render(); }));
  ['education','meetups'].forEach(id => $('#'+id)?.addEventListener('click', () => { location.hash = id; selectDataset(id); }));
  $('#export').addEventListener('click', () => {
    if (!data) return;
    const keys = dataset === 'education' ? ['cohort','month','year','area','venue','graduates'] : ['date','theme','venue','attendance','estimated'];
    const cell = value => '"'+String(value ?? '').replace(/"/g,'""')+'"';
    download([keys,...records.map(row => keys.map(key => key === 'year' ? recordYear(row) : row[key] ?? ''))].map(row => row.map(cell).join(',')).join('\r\n'),dataset+'.csv','text/csv;charset=utf-8');
  });
}
if (document.body.dataset.page === '2') {
  let month = 9, year = 2026;
  function calendar() {
    const title = new Date(year,month,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
    $('#month-title').textContent = title;
    $('#calendar').setAttribute('aria-label',title+' calendar');
    let html = '<span></span>'.repeat((new Date(year,month,1).getDay()+6)%7);
    for (let day=1; day<=new Date(year,month+1,0).getDate(); day++) {
      const event = year===2026 && month===9 && (day===16 || day===17), cohort = day===16 ? 19 : 20;
      html += event ? '<button aria-label="'+day+' October 2026, Cohort '+cohort+' lessons start" aria-pressed="false" data-cohort="'+cohort+'">'+day+'</button>' : '<span style="display:grid;place-items:center">'+day+'</span>';
    }
    $('#calendar').innerHTML = html;
    $('#calendar').querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      $('#calendar').querySelectorAll('button').forEach(other => other.setAttribute('aria-pressed','false'));
      button.setAttribute('aria-pressed','true'); location.hash = 'cohort-'+button.dataset.cohort;
    }));
  }
  $('#prev').onclick = () => { month--; if(month<0){month=11;year--;} calendar(); };
  $('#next').onclick = () => { month++; if(month>11){month=0;year++;} calendar(); };
  $('#reset-month').onclick = () => { year=2026;month=9;calendar(); };
  calendar();
}
