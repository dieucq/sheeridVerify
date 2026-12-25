const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const form = $('#task-form');
const field = name => form.elements.namedItem(name);

const I18N = {
  en: {
    pageTitle: 'sheeridVerify · Verification Workspace',
    brandSubtitle: 'Verification Workspace',
    langSwitchAria: 'Language',
    eyebrow: 'VERIFICATION WORKSPACE',
    heroTitle: 'Start Verification Here',
    heroSubtitle: 'Enter the details below and monitor task progress in real time.',
    taskCardTitle: 'Verification Task',
    randomFill: 'Random Fill',
    labelUrl: 'Verification URL',
    placeholderUrl: 'Paste full URL containing verificationId',
    labelFirstName: 'First name',
    labelLastName: 'Last name',
    labelBirthDate: 'Date of Birth',
    labelProxy: 'Proxy',
    placeholderProxy: 'Leave blank for direct; supports host:port:username:password',
    labelPassword: 'Access Password',
    placeholderPassword: 'Enter access password',
    addToQueue: 'Add to Queue',
    addingToQueue: 'Adding…',
    clearForm: 'Clear Form',
    privacyNote: 'Other settings are loaded from the config file; leave proxy blank for a direct connection.',
    progressTitle: 'Progress',
    stateIdle: 'Idle',
    queueLoading: 'Loading queue...',
    queueAria: 'Task queue',
    stopTask: 'Stop Task',
    resumeTask: 'Resume Task',
    deleteTask: 'Delete Task',
    activityTitle: 'Activity Log',
    activityAria: 'Activity log',
    emptyLogs: 'Progress updates will appear here once a task starts.',
    footerLeft: 'sheeridVerify / Verification Workspace',
    footerRight: 'Queue-based execution',
    connConnecting: 'Connecting',
    connOk: 'Connected',
    connAuth: 'Password required',
    connError: 'Disconnected',
    states: {
      queued: 'Queued',
      running: 'Running',
      cancelling: 'Stopping',
      completed: 'Completed',
      cancelled: 'Stopped',
      failed: 'Failed',
    },
    queueSummary: (running, concurrency, queued) => `Running ${running} / ${concurrency} · Queued ${queued}`,
    queuePosition: pos => ` · #${pos}`,
    logCount: n => `${n} ${n === 1 ? 'entry' : 'entries'}`,
    requestFailed: status => `Request failed (${status})`,
    pollDisconnected: (msg, reconnecting) => `Connection interrupted: ${msg}. ${reconnecting ? 'Reconnecting...' : 'Please refresh the page to retry.'}`,
    results: {
      cancelled: 'Task stopped',
      rateLimited: 'Too many requests, please try again later',
      proxyFailed: 'Proxy connection failed, please check proxy settings',
      statusQueryFailed: 'Status query failed, please check network or proxy',
      uploadFailed: 'File upload failed, please check network or proxy',
      networkFailed: 'Network request failed, please check network or proxy',
      statusHttpFailed: 'Status query failed, please try again later',
      apiHttpFailed: 'API request failed, please try again later',
      verificationFailed: 'Verification failed',
      taskFailed: 'Task failed',
      optionMismatch: 'Dropdown option did not match (check country, school, or page language)',
      optionAmbiguous: 'Multiple matching school options found (specify full campus name)',
      formNotReady: 'Form did not finish loading in time',
      submitNotReady: 'Submit button stayed disabled or blocked',
      humanRetryExhausted: 'Human verification check failed after 3 retries',
      documentFailed: 'Document file missing, invalid, or inaccessible',
      verified: 'Verified',
      rejected: 'Verification failed',
      filled: 'Form filled',
      manual: 'Waiting for manual input',
      pending: 'Awaiting review',
      submission_unknown: 'Awaiting submission confirmation',
      finished: 'Task finished',
    },
    activities: {
      preparingForm: 'Preparing form submission',
      submittingForm: 'Submitting form',
      waitingUpload: 'Waiting to upload document',
      uploaded: 'Document uploaded',
      awaitingConfirm: 'Awaiting submission confirmation',
      awaitingEmail: 'Waiting for email verification',
      awaitingReview: 'Awaiting review',
      queued: 'Added to queue',
      checkingStatus: 'Checking current status',
      stopping: 'Stopping task',
      resumed: 'Task resumed',
      retryingStatus: 'Status check failed temporarily, retrying',
    },
    errors: {
      UNAUTHORIZED: 'Please enter the correct access password',
      FORBIDDEN: 'Access denied or session expired. Please refresh and try again.',
      JOB_NOT_FOUND: 'Task not found or expired',
      JOB_ACTIVE: 'Please stop the task and wait for cleanup to finish before deleting',
      JOB_NOT_RESUMABLE: 'Only stopped tasks with completed cleanup can be resumed',
      SERVER_STOPPING: 'Server is shutting down',
      BODY_TOO_LARGE: 'Request payload exceeds the size limit',
      NOT_FOUND: 'Page or endpoint not found',
      WEB_ERROR: 'Request failed, please try again',
    },
  },
  vi: {
    pageTitle: 'sheeridVerify · Bảng điều khiển xác minh',
    brandSubtitle: 'Bảng điều khiển xác minh',
    langSwitchAria: 'Ngôn ngữ',
    eyebrow: 'BẢNG ĐIỀU KHIỂN XÁC MINH',
    heroTitle: 'Bắt đầu xác minh tại đây',
    heroSubtitle: 'Nhập thông tin hồ sơ bên dưới và theo dõi tiến độ tác vụ theo thời gian thực.',
    taskCardTitle: 'Tác vụ xác minh',
    randomFill: 'Điền ngẫu nhiên',
    labelUrl: 'Liên kết xác minh',
    placeholderUrl: 'Dán liên kết đầy đủ có chứa verificationId',
    labelFirstName: 'Tên · First name',
    labelLastName: 'Họ · Last name',
    labelBirthDate: 'Ngày sinh',
    labelProxy: 'Proxy',
    placeholderProxy: 'Để trống để kết nối trực tiếp; hỗ trợ host:port:username:password',
    labelPassword: 'Mật khẩu truy cập',
    placeholderPassword: 'Nhập mật khẩu truy cập',
    addToQueue: 'Thêm vào hàng đợi',
    addingToQueue: 'Đang thêm…',
    clearForm: 'Xóa biểu mẫu',
    privacyNote: 'Các cài đặt khác đọc từ tệp cấu hình; để trống proxy sẽ kết nối trực tiếp.',
    progressTitle: 'Tiến độ chạy',
    stateIdle: 'Chờ chạy',
    queueLoading: 'Đang tải hàng đợi...',
    queueAria: 'Hàng đợi tác vụ',
    stopTask: 'Dừng tác vụ',
    resumeTask: 'Tiếp tục tác vụ',
    deleteTask: 'Xóa tác vụ',
    activityTitle: 'Nhật ký hoạt động',
    activityAria: 'Nhật ký hoạt động',
    emptyLogs: 'Tiến độ sẽ được cập nhật tại đây sau khi tác vụ bắt đầu.',
    footerLeft: 'sheeridVerify / Bảng điều khiển xác minh',
    footerRight: 'Thực thi theo hàng đợi',
    connConnecting: 'Đang kết nối',
    connOk: 'Đã kết nối',
    connAuth: 'Cần mật khẩu truy cập',
    connError: 'Mất kết nối',
    states: {
      queued: 'Đang chờ',
      running: 'Đang chạy',
      cancelling: 'Đang dừng',
      completed: 'Hoàn tất',
      cancelled: 'Đã dừng',
      failed: 'Thất bại',
    },
    queueSummary: (running, concurrency, queued) => `Đang chạy ${running} / ${concurrency} · Chờ ${queued}`,
    queuePosition: pos => ` · Vị trí ${pos}`,
    logCount: n => `${n} mục`,
    requestFailed: status => `Yêu cầu thất bại (${status})`,
    pollDisconnected: (msg, reconnecting) => `Mất kết nối cập nhật: ${msg}. ${reconnecting ? 'Đang kết nối lại...' : 'Vui lòng tải lại trang để thử lại.'}`,
    results: {
      cancelled: 'Đã dừng tác vụ',
      rateLimited: 'Gửi yêu cầu quá nhanh, vui lòng thử lại sau',
      proxyFailed: 'Kết nối proxy thất bại, vui lòng kiểm tra lại proxy',
      statusQueryFailed: 'Kiểm tra trạng thái thất bại, vui lòng kiểm tra mạng hoặc proxy',
      uploadFailed: 'Tải lên tài liệu thất bại, vui lòng kiểm tra mạng hoặc proxy',
      networkFailed: 'Lỗi kết nối mạng, vui lòng kiểm tra mạng hoặc proxy',
      statusHttpFailed: 'Kiểm tra trạng thái thất bại, vui lòng thử lại sau',
      apiHttpFailed: 'Gọi API thất bại, vui lòng thử lại sau',
      verificationFailed: 'Xác minh thất bại',
      taskFailed: 'Thực thi tác vụ thất bại',
      optionMismatch: 'Không khớp lựa chọn trên biểu mẫu (kiểm tra quốc gia, trường hoặc ngôn ngữ trang)',
      optionAmbiguous: 'Có nhiều cơ sở trường trùng tên (hãy ghi đầy đủ optionText)',
      formNotReady: 'Biểu mẫu không tải kịp trong thời gian chờ',
      submitNotReady: 'Nút gửi vẫn bị khóa hoặc bị che khuất',
      humanRetryExhausted: 'Xác minh người thật thất bại sau 3 lần thử lại',
      documentFailed: 'File tài liệu bị thiếu, sai định dạng hoặc không tải được',
      verified: 'Xác minh thành công',
      rejected: 'Xác minh thất bại',
      filled: 'Đã điền biểu mẫu',
      manual: 'Đang chờ nhập thủ công',
      pending: 'Đang chờ xét duyệt',
      submission_unknown: 'Đang chờ xác nhận kết quả gửi',
      finished: 'Tác vụ đã kết thúc',
    },
    activities: {
      preparingForm: 'Đang chuẩn bị điền thông tin',
      submittingForm: 'Đang gửi thông tin',
      waitingUpload: 'Đang chờ tải lên tài liệu',
      uploaded: 'Đã tải lên tài liệu',
      awaitingConfirm: 'Đang chờ xác nhận kết quả gửi',
      awaitingEmail: 'Đang chờ xác minh email',
      awaitingReview: 'Đang chờ xét duyệt',
      queued: 'Đã thêm vào hàng đợi',
      checkingStatus: 'Đang kiểm tra trạng thái hiện tại',
      stopping: 'Đang dừng tác vụ',
      resumed: 'Đã tiếp tục tác vụ',
      retryingStatus: 'Kiểm tra trạng thái tạm lỗi, đang thử lại',
    },
    errors: {
      UNAUTHORIZED: 'Vui lòng nhập đúng mật khẩu truy cập',
      FORBIDDEN: 'Truy cập bị từ chối hoặc phiên đã hết hạn. Vui lòng tải lại trang.',
      JOB_NOT_FOUND: 'Tác vụ không tồn tại hoặc đã hết hạn',
      JOB_ACTIVE: 'Vui lòng dừng tác vụ và chờ dọn tài nguyên xong trước khi xóa',
      JOB_NOT_RESUMABLE: 'Chỉ tác vụ đã dừng và dọn xong tài nguyên mới có thể tiếp tục',
      SERVER_STOPPING: 'Dịch vụ đang tắt',
      BODY_TOO_LARGE: 'Dữ liệu gửi lên vượt quá giới hạn',
      NOT_FOUND: 'Không tìm thấy trang hoặc API',
      WEB_ERROR: 'Yêu cầu thất bại, vui lòng thử lại',
    },
  },
};

function detectLang() {
  try {
    const saved = localStorage.getItem('one-lang');
    if (saved && I18N[saved]) return saved;
  } catch { /* storage is optional */ }
  return navigator.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en';
}

let lang = detectLang();
const t = () => I18N[lang];

let token, selectedId, selectedJob, latestQueue, cursor = 0, selectionVersion = 0, busy = false, connected = false;
let connState = 'connecting';
let lastActivity = '';
const displayedResults = new Set();
const pendingActions = new Set();
let jobRecords = [];
let pollTimer, polling = false, pollRequested = false, queueActive = false, queueLoaded = false;
let connecting;
try { selectedId = sessionStorage.getItem('one-selected-job'); } catch { /* storage is optional */ }

function resultLabel(record) {
  const r = t().results;
  if (record.code === 'CANCELLED' || record.status === 'cancelled') return r.cancelled;
  if (record.code === 'API_RATE_LIMITED') return r.rateLimited;
  if (['PROXY_START_FAILED', 'PROXY_UNAVAILABLE', 'INVALID_PROXY', 'INVALID_SYSTEM_PROXY'].includes(record.code)) return r.proxyFailed;
  const stage = record.documentStage ?? record.stage;
  const querying = ['starting', 'preflight', 'query_status'].includes(stage);
  if (['API_NETWORK_ERROR', 'API_TIMEOUT', 'STATUS_REQUEST_FAILED', 'STATUS_REQUEST_TIMEOUT'].includes(record.code)) {
    return querying ? r.statusQueryFailed : stage === 'upload_bytes' ? r.uploadFailed : r.networkFailed;
  }
  if (['API_HTTP_ERROR', 'STATUS_HTTP_ERROR', 'API_RESPONSE_INVALID', 'STATUS_RESPONSE_INVALID'].includes(record.code)) {
    return querying ? r.statusHttpFailed : r.apiHttpFailed;
  }
  if (['OPTION_LABEL_MISMATCH', 'OPTION_NOT_FOUND', 'OPTION_NOT_COMMITTED'].includes(record.code)) return r.optionMismatch;
  if (record.code === 'AMBIGUOUS_OPTION') return r.optionAmbiguous;
  if (['FORM_NOT_READY', 'PAGE_LOAD_TIMEOUT'].includes(record.code)) return r.formNotReady;
  if (record.code === 'SUBMIT_NOT_READY') return r.submitNotReady;
  if (record.code === 'HUMAN_VERIFICATION_RETRY_EXHAUSTED') return r.humanRetryExhausted;
  if (['DOCUMENT_NOT_FOUND', 'INVALID_DOCUMENT', 'INVALID_DOCUMENT_URL', 'DOCUMENT_DOWNLOAD_FAILED'].includes(record.code)) return r.documentFailed;
  if (record.status === 'failed') {
    return record.currentStep === 'error' || record.errorIds?.length
      || ['VERIFICATION_UNAVAILABLE', 'HTTP_CLIENT_ERROR', 'SERVER_VALIDATION_ERROR'].includes(record.code)
      ? r.verificationFailed : r.taskFailed;
  }
  return r[record.status] ?? r.finished;
}

// Display milestones, not keystrokes. The API cursor still consumes every event.
function activity(record) {
  const a = t().activities;
  if (['run_finished', 'web_finished'].includes(record.event)) {
    const label = resultLabel(record);
    return { text: label, resultKey: label };
  }
  if (record.event === 'stage_started') {
    const text = {
      launch: a.preparingForm, fill: a.preparingForm, submit: a.submittingForm,
      document: a.waitingUpload, read_document: a.waitingUpload, cancel_sso: a.waitingUpload,
      initiate_upload: a.waitingUpload, upload_bytes: a.waitingUpload,
    }[record.stage];
    return text ? { text } : null;
  }
  if (record.event === 'stage_completed' && record.stage === 'upload_bytes') return { text: a.uploaded };
  if (['waiting_for_review', 'verification_status'].includes(record.event)) {
    if (record.code === 'AWAITING_WRITE_CONFIRMATION') return { text: a.awaitingConfirm };
    if (record.currentStep === 'emailLoop') return { text: a.awaitingEmail };
    if (record.currentStep === 'pending' || record.event === 'waiting_for_review') return { text: a.awaitingReview };
    return null;
  }
  const text = {
    web_queued: a.queued, web_started: a.checkingStatus, web_cancelling: a.stopping, web_resumed: a.resumed,
    document_refetch: a.waitingUpload, submission_uncertain: a.awaitingConfirm,
    status_query_retry: a.retryingStatus,
  }[record.event];
  return text ? { text } : null;
}

function setConn(state) {
  connState = state;
  const el = $('#connection');
  el.dataset.state = state;
  el.textContent = {
    connecting: t().connConnecting,
    ok: t().connOk,
    auth: t().connAuth,
    error: t().connError,
  }[state] ?? t().connConnecting;
}

function error(message = '') { $('#form-error').textContent = message; $('#form-error').hidden = !message; }

function updateControls() {
  $('#start').textContent = busy ? t().addingToQueue : t().addToQueue;
  $('#form-fields').disabled = busy;
  $('#start').disabled = busy;
  $('#cancel').hidden = Boolean(selectedJob?.finishedAt) || selectedJob?.state === 'cancelled';
  $('#cancel').disabled = !connected || !selectedJob || Boolean(selectedJob.finishedAt) || selectedJob.state === 'cancelling' || pendingActions.has(selectedId);
  $('#resume').hidden = selectedJob?.state !== 'cancelled';
  $('#resume').disabled = !connected || !selectedJob?.finishedAt || pendingActions.has(selectedId);
  $('#delete').hidden = !selectedJob?.finishedAt || !['completed', 'failed', 'cancelled'].includes(selectedJob.state);
  $('#delete').disabled = !connected || pendingActions.has(selectedId);
}

async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { 'X-Local-Token': token ?? '',
    ...(field('password').value ? { 'X-Web-Password': field('password').value } : {}), ...options.headers } });
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401) {
      connected = false;
      token = undefined;
      field('password').required = true;
      setConn('auth');
      updateControls();
    }
    const code = data.error?.code;
    const message = (code && t().errors[code]) || data.error?.message || t().requestFailed(response.status);
    throw Object.assign(new Error(message), { status: response.status, code });
  }
  return data;
}

function appendActivityRecord(record) {
  if (record.event === 'web_resumed') { lastActivity = ''; displayedResults.clear(); }
  const entry = activity(record);
  if (!entry || entry.text === lastActivity || (entry.resultKey && displayedResults.has(entry.resultKey))) return;
  lastActivity = entry.text;
  if (entry.resultKey) displayedResults.add(entry.resultKey);
  $('#logs .empty')?.remove();
  const item = document.createElement('li');
  const time = document.createElement('time');
  time.textContent = new Date(record.time).toLocaleTimeString(lang === 'vi' ? 'vi-VN' : 'en-US');
  item.append(time, entry.text);
  $('#logs').append(item);
  if ($('#logs').children.length > 200) $('#logs').firstElementChild.remove();
}

function rebuildLogs() {
  lastActivity = '';
  displayedResults.clear();
  $('#logs').replaceChildren();
  for (const record of jobRecords) appendActivityRecord(record);
  const count = $('#logs').querySelectorAll('li:not(.empty)').length;
  if (count === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = t().emptyLogs;
    $('#logs').replaceChildren(empty);
  }
  $('#log-count').textContent = t().logCount(count);
}

function updateErrorCode(job) {
  const el = $('#job-error-code');
  if (!el) return;
  const code = job?.result?.code;
  const stage = job?.result?.documentStage ?? job?.result?.stage ?? job?.stage;
  if (job?.state === 'failed' && code) {
    el.textContent = stage ? `${code} · stage: ${stage}` : code;
    el.hidden = false;
  } else {
    el.textContent = '';
    el.hidden = true;
  }
}

function render(job, records = []) {
  selectedJob = job;
  $('#selected-job').textContent = job.id;
  $('#job-state').textContent = t().states[job.state];
  $('#job-state').dataset.state = job.state;
  updateErrorCode(job);
  for (const record of records) {
    if (record.sequence <= cursor) continue;
    cursor = Math.max(cursor, record.sequence);
    jobRecords.push(record);
    if (jobRecords.length > 400) jobRecords.shift();
    appendActivityRecord(record);
  }
  $('#log-count').textContent = t().logCount($('#logs').querySelectorAll('li:not(.empty)').length);
  if (records.length) $('#logs').scrollTop = $('#logs').scrollHeight;
  updateControls();
}

function selectJob(job) {
  if (selectedId !== job.id) {
    selectionVersion++;
    cursor = 0;
    lastActivity = '';
    displayedResults.clear();
    jobRecords = [];
    $('#logs').replaceChildren();
    $('#log-count').textContent = t().logCount(0);
  }
  selectedId = job.id;
  try { sessionStorage.setItem('one-selected-job', selectedId); } catch { /* optional */ }
  render(job);
}

function clearSelection() {
  selectionVersion++;
  selectedId = selectedJob = undefined;
  cursor = 0;
  lastActivity = '';
  displayedResults.clear();
  jobRecords = [];
  try { sessionStorage.removeItem('one-selected-job'); } catch { /* optional */ }
  $('#selected-job').textContent = '';
  updateErrorCode(undefined);
  $('#job-state').textContent = t().stateIdle;
  delete $('#job-state').dataset.state;
  $('#log-count').textContent = t().logCount(0);
  const empty = document.createElement('li');
  empty.className = 'empty';
  empty.textContent = t().emptyLogs;
  $('#logs').replaceChildren(empty);
  updateControls();
}

function renderQueue(queue) {
  latestQueue = queue;
  $('#queue-summary').textContent = t().queueSummary(queue.running, queue.concurrency, queue.queued);
  $('#jobs').replaceChildren();
  for (const job of queue.jobs) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.jobId = job.id;
    button.setAttribute('aria-pressed', String(job.id === selectedId));
    const id = document.createElement('span');
    id.textContent = job.id;
    const state = document.createElement('span');
    state.textContent = t().states[job.state] + (job.state === 'queued' ? t().queuePosition(job.queuePosition) : '');
    button.append(id, state);
    button.addEventListener('click', () => { selectJob(job); renderQueue(queue); requestPoll(); });
    item.append(button);
    $('#jobs').append(item);
  }
}

function applyLanguage(nextLang) {
  if (!I18N[nextLang]) return;
  lang = nextLang;
  try { localStorage.setItem('one-lang', lang); } catch { /* storage is optional */ }
  document.documentElement.lang = lang;
  document.title = t().pageTitle;
  for (const button of $$('.lang-switch button')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  }
  for (const el of $$('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (typeof t()[key] === 'string') el.textContent = t()[key];
  }
  for (const el of $$('[data-i18n-placeholder]')) {
    const key = el.dataset.i18nPlaceholder;
    if (typeof t()[key] === 'string') el.placeholder = t()[key];
  }
  for (const el of $$('[data-i18n-aria]')) {
    const key = el.dataset.i18nAria;
    if (typeof t()[key] === 'string') el.setAttribute('aria-label', t()[key]);
  }
  setConn(connState);
  if (latestQueue) renderQueue(latestQueue);
  else $('#queue-summary').textContent = t().queueLoading;
  if (selectedJob) {
    $('#job-state').textContent = t().states[selectedJob.state];
    rebuildLogs();
  } else {
    $('#job-state').textContent = t().stateIdle;
    rebuildLogs();
  }
  updateControls();
}

function requestPoll() {
  clearTimeout(pollTimer);
  if (polling) { pollRequested = true; return; }
  void poll();
}
async function poll() {
  if (polling || !connected) return;
  polling = true;
  pollRequested = false;
  try {
    const requestedVersion = selectionVersion;
    const queue = await api('/api/jobs');
    if (selectionVersion !== requestedVersion) return;
    queueLoaded = true;
    queueActive = queue.jobs.some(job => !job.finishedAt);
    if (!selectedId || !queue.jobs.some(job => job.id === selectedId)) {
      const next = queue.jobs.find(job => !job.finishedAt) ?? queue.jobs.at(-1);
      if (next) selectJob(next);
      else if (selectedId) clearSelection();
    }
    renderQueue(queue);
    const id = selectedId;
    const version = selectionVersion;
    const job = queue.jobs.find(job => job.id === id);
    if (job) {
      // Finished tasks only need a final read for logs that have not been shown.
      if (!job.finishedAt || job.lastSequence > cursor) {
        const data = await api(`/api/jobs/${id}?after=${cursor}`);
        if (selectedId === id && selectionVersion === version) render(data.job, data.events);
      } else render(job);
    }
  } catch (reason) {
    error(reason.status === 401 ? reason.message : t().pollDisconnected(reason.message, queueActive || !queueLoaded));
  } finally {
    polling = false;
    // Keep a single timer while there is work; an idle page sends no requests.
    if (connected && (pollRequested || queueActive || !queueLoaded)) {
      pollTimer = setTimeout(poll, pollRequested ? 0 : 1000);
    }
  }
}
form.addEventListener('change', updateControls);
form.addEventListener('reset', () => { error(); setTimeout(updateControls, 0); });
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  error();
  const value = name => field(name).value.trim();
  const input = Object.fromEntries(['url', 'firstName', 'lastName', 'birthDate', 'proxy'].map(name => [name, value(name)]));
  busy = true;
  updateControls();
  try {
    if (!connected && !await connect()) return;
    const { job } = await api('/api/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
    selectJob(job);
  } catch (reason) { error(reason.message); }
  finally { busy = false; updateControls(); requestPoll(); }
});
async function taskAction(action) {
  const id = selectedId;
  if (!id || pendingActions.has(id)) return;
  pendingActions.add(id);
  selectionVersion++;
  error();
  updateControls();
  try {
    if (action === 'delete') {
      await api(`/api/jobs/${id}`, { method: 'DELETE' });
      selectionVersion++;
      if (selectedId === id) clearSelection();
    } else {
      const { job } = await api(`/api/jobs/${id}/${action}`, { method: 'POST' });
      if (selectedId === id) { selectionVersion++; render(job); }
    }
  } catch (reason) { error(reason.message); }
  finally { pendingActions.delete(id); updateControls(); requestPoll(); }
}
const FIRST_NAMES = [...new Set(`
  James John Robert Michael William David Richard Joseph Thomas Daniel Matthew Anthony Andrew Joshua Ryan
  Tyler Brandon Kevin Ethan Nathan Christopher Charles Mark Steven Paul Donald George Kenneth Edward Brian
  Ronald Timothy Jason Jeffrey Gary Jacob Nicholas Eric Jonathan Stephen Larry Justin Scott Frank Benjamin
  Gregory Samuel Raymond Patrick Alexander Jack Dennis Jerry Aaron Jose Adam Henry Douglas Zachary Peter
  Kyle Walter Harold Jeremy Carl Keith Roger Gerald Christian Terry Sean Arthur Austin Noah Lawrence
  Jesse Joe Bryan Billy Jordan Albert Dylan Bruce Willie Gabriel Alan Juan Logan Wayne Ralph Roy Eugene
  Randy Vincent Russell Louis Philip Bobby Johnny Bradley Liam Mason Lucas Aiden Caleb Owen Connor Hunter
  Isaac Luke Evan Gavin Chase Cole Blake Wyatt Carter Landon Colin Garrett Trevor Dustin Spencer Marcus
  Mary Jennifer Linda Elizabeth Jessica Sarah Karen Emily Ashley Hannah Olivia Emma Madison Abigail
  Samantha Rachel Lauren Megan Jeannette Grace Patricia Barbara Susan Nancy Lisa Betty Margaret Sandra
  Kimberly Donna Michelle Dorothy Carol Amanda Melissa Deborah Stephanie Rebecca Sharon Laura Cynthia
  Kathleen Amy Angela Shirley Anna Brenda Pamela Nicole Helen Katherine Christine Debra Catherine
  Carolyn Janet Ruth Maria Heather Diane Virginia Julie Joyce Victoria Kelly Christina Joan Evelyn
  Judith Andrea Cheryl Martha Frances Jacqueline Ann Gloria Teresa Kathryn Sara Janice Jean Alice
  Julia Judy Beverly Denise Marilyn Amber Danielle Brittany Diana Natalie Sophia Isabella Ava Mia
  Charlotte Amelia Harper Ella Chloe Lily Zoe Addison Aubrey Brooklyn Savannah Claire Audrey Leah
  Allison Paige Morgan Kayla Taylor Alexis Sydney Haley Courtney Brianna Jasmine Erin Molly Vanessa
  Caroline Natasha Jenna Kendra Monica Erica Tiffany Lindsey Kristen Valerie Bethany Shelby Mackenzie
`.trim().split(/\s+/))];
const LAST_NAMES = [...new Set(`
  Smith Johnson Williams Brown Jones Garcia Miller Davis Wilson Anderson Taylor Thomas Moore Martin
  Jackson Thompson White Harris Clark Lewis Robinson Walker Young Allen King Wright Scott Hill Green
  Adams Baker Nelson Carter Mitchell Roberts Turner Phillips Campbell Parker Conroy Rodriguez Martinez
  Hernandez Lopez Gonzalez Perez Lee Sanchez Ramirez Torres Flores Rivera Gomez Diaz Evans Edwards
  Collins Stewart Morris Rogers Reed Cook Morgan Bell Murphy Bailey Cooper Richardson Cox Howard Ward
  Peterson Gray James Watson Brooks Kelly Sanders Price Bennett Wood Barnes Ross Henderson Coleman
  Jenkins Perry Powell Long Patterson Hughes Washington Butler Simmons Foster Bryant Alexander Russell
  Griffin Hayes Myers Ford Hamilton Graham Sullivan Wallace Woods West Cole Jordan Owens Reynolds
  Fisher Ellis Harrison Gibson McDonald Cruz Marshall Ortiz Gomez Murray Freeman Wells Webb Simpson
  Stevens Tucker Porter Hunter Hicks Crawford Henry Boyd Mason Kennedy Warren Dixon Burns Gordon Shaw
  Holmes Rice Robertson Hunt Black Daniels Palmer Mills Nichols Grant Knight Ferguson Rose Stone
  Hawkins Dunn Perkins Hudson Spencer Gardner Stephens Payne Pierce Berry Matthews Arnold Wagner
  Willis Ray Watkins Olson Carroll Duncan Snyder Hart Cunningham Bradley Lane Andrews Ruiz Harper Fox
  Riley Armstrong Carpenter Weaver Greene Lawrence Elliott Chavez Sims Austin Peters Kelley Franklin
  Lawson Fields Ryan Schmidt Carr Vasquez Castillo Wheeler Chapman Oliver Montgomery Richards
  Williamson Johnston Banks Meyer Bishop McCoy Howell Morrison Hansen Fernandez Harvey Little Burton
  Stanley George Jacobs Reid Fuller Lynch Dean Gilbert Garrett Romero Welch Larson Frazier Burke
  Hanson Day Mendoza Moreno Bowman Medina Fowler Brewer Hoffman Carlson Silva Pearson Holland Douglas
  Fleming Jensen Vargas Byrd Davidson Hopkins May Terry Herrera Wade Soto Walters Curtis Neal Caldwell
`.trim().split(/\s+/))];
const pick = list => list[Math.floor(Math.random() * list.length)];
function randomBirthDate() {
  // Random date for an age of roughly 18–26 years.
  const now = new Date();
  const start = new Date(now.getFullYear() - 26, now.getMonth(), now.getDate()).getTime();
  const end = new Date(now.getFullYear() - 18, now.getMonth(), now.getDate()).getTime();
  const date = new Date(start + Math.random() * (end - start));
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
$('#random-fill').addEventListener('click', () => {
  field('firstName').value = pick(FIRST_NAMES);
  field('lastName').value = pick(LAST_NAMES);
  field('birthDate').value = randomBirthDate();
  updateControls();
});
for (const button of $$('.lang-switch button')) {
  button.addEventListener('click', () => applyLanguage(button.dataset.lang));
}
$('#cancel').addEventListener('click', () => taskAction('cancel'));
$('#resume').addEventListener('click', () => taskAction('resume'));
$('#delete').addEventListener('click', () => taskAction('delete'));
function connect() {
  if (connecting) return connecting;
  connecting = (async () => {
    try {
      const session = await api('/api/session');
      token = session.token;
      connected = true;
      field('password').required = false;
      setConn('ok');
      error();
      updateControls();
      requestPoll();
      return true;
    } catch (reason) {
      if (reason.status === 401) setConn('auth'); else setConn('error');
      if (reason.status !== 401 || field('password').value) error(reason.message);
      return false;
    } finally { connecting = undefined; }
  })();
  return connecting;
}
field('password').addEventListener('change', () => { if (field('password').value) void connect(); });
applyLanguage(lang);
void connect();
