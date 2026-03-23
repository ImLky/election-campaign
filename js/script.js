/**
 * 선거 후보자 웹페이지 - 인터랙션 스크립트
 *
 * 기능:
 *   - 모바일 햄버거 메뉴
 *   - D-day 카운트다운
 *   - 설문조사 투표 + 결과 표시
 *   - 스크롤 시 네비 활성화
 */

document.addEventListener('DOMContentLoaded', function () {
  initHamburgerMenu();
  initDdayCountdown('2026-04-08');
  initPoll();
  initScrollSpy();
});

/* === 햄버거 메뉴 (Mobile) === */
function initHamburgerMenu() {
  var hamburger = document.getElementById('hamburger');
  var navList = document.getElementById('navList');

  if (!hamburger || !navList) return;

  hamburger.addEventListener('click', function () {
    navList.classList.toggle('nav__list--open');
  });

  navList.addEventListener('click', function (e) {
    if (e.target.classList.contains('nav__link')) {
      navList.classList.remove('nav__list--open');
    }
  });
}

/* === D-day 카운트다운 === */
function initDdayCountdown(electionDateStr) {
  var ddayElement = document.getElementById('dday');
  if (!ddayElement) return;

  updateDday(ddayElement, electionDateStr);
}

function updateDday(element, dateStr) {
  var today = new Date();
  today.setHours(0, 0, 0, 0);

  var election = new Date(dateStr);
  election.setHours(0, 0, 0, 0);

  var diff = Math.ceil((election - today) / (1000 * 60 * 60 * 24));

  if (diff > 0) {
    element.textContent = 'D-' + diff;
  } else if (diff === 0) {
    element.textContent = 'D-DAY';
    var msgEl = element.parentElement.querySelector('.sidebar__countdown-msg');
    if (msgEl) msgEl.textContent = '오늘이 투표일입니다!';
  } else {
    element.textContent = 'D+' + Math.abs(diff);
    var msgEl2 = element.parentElement.querySelector('.sidebar__countdown-msg');
    if (msgEl2) msgEl2.textContent = '선거가 종료되었습니다';
  }
}

/* === 설문조사 === */
function initPoll() {
  var form = document.getElementById('pollForm');
  var resultDiv = document.getElementById('pollResult');
  if (!form || !resultDiv) return;

  var storageKey = 'election_poll_voted';
  var dataKey = 'election_poll_data';

  if (localStorage.getItem(storageKey)) {
    showPollResult(resultDiv, form);
    return;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var selected = form.querySelector('input[name="issue"]:checked');
    if (!selected) return;

    savePollVote(selected.value, dataKey);
    localStorage.setItem(storageKey, 'true');
    showPollResult(resultDiv, form);
  });
}

function savePollVote(value, dataKey) {
  var data = JSON.parse(localStorage.getItem(dataKey) || '{}');
  data[value] = (data[value] || 0) + 1;
  localStorage.setItem(dataKey, JSON.stringify(data));
}

function showPollResult(resultDiv, form) {
  var dataKey = 'election_poll_data';
  var data = JSON.parse(localStorage.getItem(dataKey) || '{}');

  var labels = {
    economy: '경제 활성화',
    education: '교육 개선',
    welfare: '의료/복지',
    environment: '환경/교통'
  };

  var total = Object.values(data).reduce(function (sum, v) { return sum + v; }, 0);
  if (total === 0) total = 1;

  var html = '';
  Object.keys(labels).forEach(function (key) {
    var count = data[key] || 0;
    var percent = Math.round((count / total) * 100);
    html += '<div class="poll-bar">';
    html += '  <div class="poll-bar__label"><span>' + labels[key] + '</span><span>' + percent + '%</span></div>';
    html += '  <div class="poll-bar__track"><div class="poll-bar__fill" style="width:' + percent + '%"></div></div>';
    html += '</div>';
  });

  form.style.display = 'none';
  resultDiv.style.display = 'block';
  resultDiv.innerHTML = html;
}

/* === 스크롤 스파이 (네비 활성화) === */
function initScrollSpy() {
  var sections = document.querySelectorAll('section[id], footer[id]');
  var navLinks = document.querySelectorAll('.nav__link');

  if (sections.length === 0 || navLinks.length === 0) return;

  window.addEventListener('scroll', function () {
    var scrollPos = window.scrollY + 100;

    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      var id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(function (link) {
          link.classList.remove('nav__link--active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('nav__link--active');
          }
        });
      }
    });
  });
}
