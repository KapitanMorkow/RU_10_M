let sec_per_turn = 30;

let sec = 0;
let song_count = 0;
let poster_count = 1;
let answers;
let correct = 0;
let score = 0;
let f_packages = 1;
let m_packages = 1;
let gr_packages = 1;
let hardcore_level = 1;
let options;
let skill = '';
let rate = '';
let lang = '';
let year = '';
let genre = '';
let artist_type = '';
let audioPath = 'audio/ru/';
let imgPath = 'img/';
let finalMessage = '';
let modeToggle;
let setMedia;
let rightAnswer;
let toggleFlag = false;
let withoutAnswers = false;
let isSingle = true;
let audio;
let start_count_down = false;
let rating = [];
let songs_backup;
let overall;

function mirror(txt, speed = 20, color){
$('#mirror_txt').replaceWith( '<marquee id="mirror_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function mirror_eval(txt, speed = 20, color){
$('#eval_txt').replaceWith( '<marquee id="eval_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function choose(num){
	$('#pause').show();
	let answer = '';
	if(num){
		answer = options[num-1];
	} else {
		answer = $('#answer_input').val();
	}
	start_count_down = false;
	if(audio && audio.paused){
		audio.play();
	}
	modeToggle();
	let group = songs[song_count].group;
	let song = songs[song_count].song;
	let song_year = songs[song_count].year;
	if(!song_year) {
		song_year = '';
	} else {
		song_year = ' (' + song_year + ')';
	}
	if(answer.toUpperCase() == songs[song_count].group.toUpperCase()){
		mirror_eval(rightAnswer(song_year), 20, "green");
		$("#option_" + num).addClass("green");
		correct++;
		if (!~rate.indexOf('+ ' + group)){
			$('#rate').html(rate = '<br/>+ ' + group + rate);
		}
		$('#score').html(++score);
	} else {
		mirror_eval(rightAnswer(song_year), 20, "red");
		$("#option_" + num).addClass("red");
		$('#skill').html(skill = '<br/>- ' + group + '<br/>"' + song + '"' + song_year + skill);
	}
		toggleGameButton();
		next();
}

function rightAnswer_EN(){
	return songs[song_count].song;
}

function rightAnswer_RU(year){
	return songs[song_count].group + ' "' + songs[song_count].song + '"' + year;
}

function next(){
	if(song_count==songs.length-1){
		$('#song_count').html(song_count+1);
		$('#song').css("visibility", "hidden");
		$('#mirror').show();
		let overall = songs.length
		let percent = calculatePercent(correct,overall);
		let msg = 'Верно: ' + percent + '%('
		+ correct + '/' + overall + ').';
		let color = 'red';
		if(percent>=65){
			color = 'green';
			msg+=finalMessage; 
		} else{
			msg+=' Послушайте ещё песенок и попробуйте снова.'
		}
		mirror(msg, 20, color);
		emptyOptions();
		song_count=0;
		shuffle(songs);
	} else {
		$('#song_count').html(++song_count);
		toggleLearn();
	}
}

function calculatePercent(correct,overall){
	let num = correct/overall*100;
	return parseFloat(num).toFixed(0);
}

function toggle(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
		$('.game_button').prop('disabled', true);
	} else {
		$('#learn').prop('disabled', true);
		$('.game_button').prop('disabled', false);
	}
}

function toggleLearn(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
	} else {
		$('#learn').prop('disabled', true);
	}
}

function toggleGameButton(){
	if($('.game_button').is('[disabled]')){
		$('.game_button').prop('disabled', false);
	} else {
		$('.game_button').prop('disabled', true);
	}
}

let lang_letter;

function learn(){
	hide_navi_icons();
	if(withoutAnswers){
		$('.without_answers').show();
	} else {
		$('.answer').show();
	}
	$('#pause').hide();
	$('#back').hide();
	$('#package_content').hide();
	$('#answer_input').val('');
	decolorOptions();
	modeToggle();
	toggleLearn();
	toggleGameButton();
	randomAnswers();
	setMedia();
	count_down(sec_per_turn);
	$('#mirror').hide();
}

async function sec_15(){
	if(audio.paused){
		audio.play();
		count_down(15);
	} else {
		audio.currentTime += 15;
		if(time_left < 15){
			time_left = 15;
		}
	}
}

function song_pause() {
	if(audio.paused){
		audio.play();
	} else {
		audio.pause();
	}
}

let time_left = 0;
async function count_down(end){
	start_count_down = true;
	time_left = end;
	while(start_count_down && time_left-- > 0){
		await sleep(1000);
		if(isSingle){	
			$('#sec').html(new Intl.NumberFormat().format(sec+=1));
		} else if(isP1Turn) {
			$('#p1_sec').html(new Intl.NumberFormat().format(p1_sec+=1));
		} else {
			$('#p2_sec').html(new Intl.NumberFormat().format(p2_sec+=1));
		}
	}
	if(start_count_down){
		audio.pause();
	}
}

let time_min = 0;
async function count_time(){
	while(true){
		await sleep(60000);
		$('#min').html(++time_min);
	}
}

function time_toggle() {
	$('#sec_h2').toggle();
	$('#min_h2').toggle();
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function decolorOptions(){
	for(let i = 1; i <= 4; i++){
		$("#option_" + i).removeClass("red");
		$("#option_" + i).removeClass("green");
	}
}

function setAudio(){
	if(audio){
		audio.pause();
	}
	if(!songs[song_count].audioPath){
		audio = new Audio(audioPath + songs[song_count].id + '.mp3');
	} else {
		audio = new Audio(songs[song_count].audioPath + '.mp3');
	}
	audio.play();
}

function randomAnswers(){
	options = [];
	let current_answers = answers;
	current_answers = removeDuplicates(current_answers);
	let correctAnswer = songs[song_count].group;
	options.push(correctAnswer);
	removeItemOnce(current_answers,correctAnswer);
	if(current_answers.length > 4){
		removeItemOnce(answers,correctAnswer);
	} else {
		current_answers = removeItemOnce(removeDuplicates(songs.map(item=>item.group)),correctAnswer);
	}
	shuffle(current_answers);
	options.push(current_answers[0]);
	options.push(current_answers[1]);
	options.push(current_answers[2]);
	shuffle(options);
	$('#option_1').html(options[0]);
	$('#option_2').html(options[1]);
	$('#option_3').html(options[2]);
	$('#option_4').html(options[3]);
}

function skipGroup(flag, group){
	group = group.replace("#", "'");
	if(!flag.checked){
		songs = jQuery.grep(songs, function(value) {
		  return value.group != group;
		});
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	} else {
		$('.group_item').prop('checked', true);
		songs = songs_backup;
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	}
}

function emptyOptions(){
	$('#option_1').html('');
	$('#option_2').html('');
	$('#option_3').html('');
	$('#option_4').html('');
}

function removeItemOnce(arr, value) {
  var index = arr.indexOf(value);
  if (index > -1) {
    arr.splice(index, 1);
  }
  return arr;
}

function removeDuplicates(arr) {
	var uniqueValues = [];
	$.each(arr, function(i, el){
		if($.inArray(el, uniqueValues) === -1) uniqueValues.push(el);
	});
	return uniqueValues;
}

function shuffle(array) {
  array.sort(() => Math.random() - 0.5);
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function play_pause() {
   var mediaVideo = $("#song").get(0);
   if (mediaVideo.paused) {
       mediaVideo.play();
   } else {
       mediaVideo.pause();
  }
}

function toggleArtist(){
	if(toggleFlag){
		$('#artist').attr("src",  songs[song_count].imgPath + ".jpg");
		$('#artist').toggle();
	} else {
		toggleFlag = true;
	}
}

function load(){
	$('#answer_input').keypress(function (e) {
	  if (e.which == 13) {
		choose();
		return false;
	  }
	});	
	setup();
}

// RU songs
const ru_2010_m_icon = [
	'ru_pop',
	'rap',
	'pop',
	'pop_2'
];

const RU_2010_M_PACK_1 = 1;
const RU_2010_M_PACK_2 = 2;
const RU_2010_M_PACK_3 = 3;
const RU_2010_M_PACK_4 = 4;

let ru_2010_m = [
	{
		pack : RU_2010_M_PACK_1,
		group : 'Сергей Трофимов',
		song : "Не расcказывай (2010)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Митя Фомин',
		song : "Ла-Ла (2010)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Стас Михайлов',
		song : "Отпусти (ft Таисия Повалий) (2010)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Филипп Киркоров',
		song : "Струны",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Филипп Киркоров',
		song : "Снег",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Стас Пьеха',
		song : "Я и ты (ft Слава) (2013)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Григорий Лепс',
		song : "Самый лучший день (2011)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Митя Фомин',
		song : "Paninaro (Огни большого города) (2011)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Стас Михайлов',
		song : "Только ты (2011)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Дима Билан',
		song : "Я просто люблю тебя (2010)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Доминик Джокер',
		song : "Если ты со мной (2012)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Григорий Лепс',
		song : "Водопадом (2012)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Филипп Киркоров',
		song : "Я отпускаю тебя",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Иракли',
		song : "Нелюбовь (ft Даша Суворова) (2016)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Стас Пьеха',
		song : "Старая история (2012)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Джиган',
		song : "Нас больше нет (2012)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Dan Balan',
		song : "Лишь до утра (2011)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Семён Слепаков',
		song : "Круглосуточно красивая женщина",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Григорий Лепс',
		song : "Я счастливый (2013)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Егор Крид',
		song : "Невеста (2015)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Егор Крид',
		song : "Будильник (2015)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Макс Корж',
		song : "Небо поможет нам (2012)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Макс Корж',
		song : "Малый повзрослел (2016)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Макс Корж',
		song : "Это наш путь (2022)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Иван Дорн',
		song : "Бигуди",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Баста',
		song : "Сансара (2017)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Баста',
		song : "Каменные цветы (2014)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Баста',
		song : "Райские яблоки (2013)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Иван Дорн',
		song : "Школьное окно",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Иван Дорн',
		song : "Стыцамэн",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Егор Крид',
		song : "Слеза (2018)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Feduk',
		song : "Хлопья летят наверх (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Feduk',
		song : "Моряк (2017)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Feduk',
		song : "27 (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Элджей',
		song : "Розовое вино (ft Feduk) (2017)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Элджей',
		song : "360° (2017)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Элджей',
		song : "Минимал (2017)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Matrang',
		song : "Медуза (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Matrang',
		song : "От Луны до Марса (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Matrang',
		song : "Вода (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Jah Khalib',
		song : "Ты словно целая вселенная (2015)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Jah Khalib',
		song : "Медина (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Jah Khalib',
		song : "Сжигая дотла (2016)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Jony',
		song : "Без тебя я не я (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Jony',
		song : "Love Your Voice (2019)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Jony',
		song : "Лали (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Мот',
		song : "Капкан (2016)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Мот',
		song : "Сопрано (2017)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Мот',
		song : "Она не твоя (2018)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Ислам Итляшев',
		song : "Салам алейкум братьям (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Ислам Итляшев',
		song : "Странник (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Ислам Итляшев',
		song : "Сабина (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Сергей Лазарев',
		song : "В Самое Сердце (2018)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Сергей Лазарев',
		song : "Шёпотом (2017)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Сергей Лазарев',
		song : "Это всё она (2015)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'MACAN',
		song : "Пьяное голосовое (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'MACAN',
		song : "Shazam (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'MACAN',
		song : "М16 (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Niletto',
		song : "Любимка (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Niletto',
		song : "Повезёт (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Niletto',
		song : "Довела (ft BITTUEV) (2019)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Хабиб',
		song : "Недотрога (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Хабиб',
		song : "Лето любовь (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Хабиб',
		song : "Фосфор (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Тима Белорусских',
		song : "Витаминка (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Тима Белорусских',
		song : "Незабудка (2018)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Тима Белорусских',
		song : "Мокрые кроссы (2018)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Мот',
		song : "Белые ночи (2018)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Мот',
		song : "Как к себе домой (2019)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Niletto',
		song : "Грустный смайл (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Хаски',
		song : "Иуда (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Хаски',
		song : "Панелька (2017)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Хаски',
		song : "Пуля-дура (2016)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Джиган',
		song : "#НадоПодкачаться (2013)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Джиган',
		song : "Холодное сердце (ft Анна Седокова) (2012)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Егор Крид',
		song : "Мне нравится (2016)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Алексей Воробьёв',
		song : "#Сумасшедшая (2015)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Алексей Воробьёв',
		song : "Я тебя люблю (2017)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Алексей Воробьёв',
		song : "Самая красивая (2016)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Markul',
		song : "Скалы (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Markul',
		song : "Худший друг (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Слава КПСС',
		song : "АНИМЕ ГАНГРЕЙВ (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Слава КПСС',
		song : "Грустные танцы (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : '10AGE',
		song : "Зоопарк (2021)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'ALBLAK 52',
		song : "+7(952)812 (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'AP$ENT',
		song : "Можно я с тобой (2022)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'ATL',
		song : "Солнышко (2019)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Poёt',
		song : "БЕГИ (ft DJ Smash) (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Bobina',
		song : "Нефть (ft DJ Smash ft Vengerov ft Matua & Averin & Kravets) (2013)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'HENSY',
		song : "Поболело и прошло (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'HOMIE',
		song : "Безумно можно быть первым (2014)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Icegergert',
		song : "Банк (ft Zivert) (2025)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Jakone',
		song : "Дорога дальняя (ft Kiliana) (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Jazzdauren',
		song : "Дарите женщинам цветы (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Kamazz',
		song : "В тебе до капли растворюсь (2016)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'kizaru',
		song : "Дежавю (2019)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : "L'One",
		song : "Все Танцуют Локтями (2013)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Limba',
		song : "Секрет (2022)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Lizer',
		song : "Корабли (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Loc-Dog',
		song : "Снимки (2019)"
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Mnogoznaal',
		song : "Колхозник (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Mujuice',
		song : "Кровь На Танцполе (2011)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Натан',
		song : "Дерзкая (ft Тимати) (2015)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Pharaon',
		song : "5 минут назад (ft Boulevard Depo) (2016)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Пика',
		song : "Патимэйкер (2016)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Cygo',
		song : "Panda E (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : "Ramil'",
		song : "Сияй (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'SALUKI',
		song : "ОГНЕЙ (2022)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Саша Санта',
		song : "Завязали (ft Артём Качер) (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Sevak',
		song : "Жди меня там (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'SQWOZ BAB',
		song : "Озеро в лесу (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'ST',
		song : "Бумер (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'T-Fest',
		song : "Улети (2017)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'T-Killah',
		song : "Гречка мартини (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Toxi$',
		song : "I GOT U (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'VTORNIK',
		song : "Run Run Run (2021)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Xcho',
		song : "Волна (2019)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'ZippO',
		song : "Держи её за руку (2016)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Zvonkiy',
		song : "Голоса (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Антоха МС',
		song : "Время ток (2017)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Артем Пивоваров',
		song : "Кислород (2017)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Вадяра Блюз',
		song : "Есть как есть (2019)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Вася Обломов',
		song : "Еду в Магадан (2010)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Влад Соколовский',
		song : "Осколки души (2013)"
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Вова Солодков',
		song : "Барабулька (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Ганвест',
		song : "Никотин (2018)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Гарик Кричевский',
		song : "Мой номер 245 (2016)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Гарри Топор',
		song : "Арес 12 (2017)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Гио Пика',
		song : "Где прошла ты (ft Кравц) (2023)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Ицык Цыпер',
		song : "Дымок (2023)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Карандаш',
		song : "Права (2017)"
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Людмил Огурченко',
		song : "Таити (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Макс Барских',
		song : "Туманы (2016)"
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Максим Свобода',
		song : "Мы бы (2021)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Мальбэк',
		song : "Гипнозы (ft Сюзанна) (2017)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Миша Маврин',
		song : "Французский поцелуй (ft ХАННА) (2020)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'МС Хованский',
		song : "Супервейпер (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'МУККА',
		song : "Девочка с каре (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'наше последнее лето',
		song : "неважно (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Нурминский',
		song : "Валим (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Олег Кензов',
		song : "#Ракетабомбапетарда (2019)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Паша Панамо',
		song : "Говорили (2016)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Скриптонит',
		song : "Вечеринка (2015)"
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Славик Погосов',
		song : "Монро (2022)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Смоки Мо',
		song : "Было и было (2013)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Тимур Родригез',
		song : "О тебе (2013)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'тринадцать карат',
		song : "закрываю глаза (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Хамиль',
		song : "Нелётная (2014)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'Шым',
		song : "Песня про месть (2016)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Эльбрус Джанмирзоев',
		song : "Бродяга (2016)"
	},
	{
		pack : RU_2010_M_PACK_4,
		group : 'ЮрКисс',
		song : "Выстрелы (2021)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Amirchik',
		song : "Эта любовь (2022)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'EMIN',
		song : "Я лучше всех живу (2013)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'BLIZKEY',
		song : "Горы (2024)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Митя Фомин',
		song : "Все Будет Хорошо (2010)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'ALEKSEEV',
		song : "Пьяное солнце (2015)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'ALEKSEEV',
		song : "Чувствую душой (2016)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Алексей Чумаков',
		song : "Девочка, девушка, женщина (2013)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Алексей Чумаков',
		song : "Счастье (2013)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Алексей Чумаков',
		song : "Тут и там (2013)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Александр Панайотов',
		song : "Именами (2018)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Александр Панайотов',
		song : "Непобедимый (2016)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Александр Панайотов',
		song : "Исключительно твой (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Олег Майями',
		song : "Если ты со мной (2017)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Олег Майями',
		song : "Отпусти (2018)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'NЮ',
		song : "Верь в меня (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'NЮ',
		song : "Я буду бухать (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Мот',
		song : "День и ночь (2016)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'Мот',
		song : "Соло (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Jony',
		song : "Комета (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Лёша Свик',
		song : "Девчонка (2019)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Лёша Свик',
		song : "Дым (2018)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Лёша Свик',
		song : "Малиновый свет (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Chris Yank',
		song : "Холодно (2021)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Tony Igy (Dj)',
		song : "Astronomia (2010)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'HOLLYFLAME',
		song : "Тону (2026)",
		ignore : true
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'ZippO',
		song : "Остаток слов (2016)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'EMIN',
		song : "Нежная (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'ELMAN',
		song : "Антигерой (2019)"
	},
	{
		pack : RU_2010_M_PACK_1,
		group : 'ELMAN',
		song : "Мой океан (2018)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Кравц',
		song : "Обнуляй (2012)"
	},
	{
		pack : RU_2010_M_PACK_3,
		group : 'Кравц',
		song : "Вспоминать (2010)"
	},
	{
		pack : RU_2010_M_PACK_2,
		group : 'Loc-Dog',
		song : "На расстоянии (2016)"
	}
];

let ru_2010_m_1 =	ru_2010_m.filter(item => item.pack == 1);
let ru_2010_m_2 =	ru_2010_m.filter(item => item.pack == 2);
let ru_2010_m_3 =	ru_2010_m.filter(item => item.pack == 3);
let ru_2010_m_4 =	ru_2010_m.filter(item => item.pack == 4);

let music = [
	{
		arr: ru_2010_m,
		lang: 'ru',
		year: '2010',
		type: 'm',
		packs: [
				{
					arr: ru_2010_m_1,
					name: 'RU 2010s Male: Pop',
				},
				{
					arr: ru_2010_m_2,
					name: 'RU 2010s Male: Rap',
				},
				{
					arr: ru_2010_m_3,
					name: 'RU 2010s Male: One Hit Wonders',
				},
				{
					arr: ru_2010_m_4,
					name: 'RU 2010s Male: One Hit Wonders less famous',
				}
			]
	}
]

let songs_to_map;
let mapping_result;
function map_songs(){
	back = back_to_current_pack;
	$('.package').hide();
	$('#mirror').hide();
	$('#map').hide();
	$('#package_content').hide();
	$('#sec_15_hist').show();
	$('#mapping_content').show();
	toggleLearn();
	for(var j=0; j < music.length; j++){
		music[j].arr = generateSongIdsWithPrefix(music[j].arr, music[j].lang, 
												music[j].year, music[j].type);
	}
	showMapping(0, "en_2000_gr", "gr");
}

function select_mapping_button(suffix, type){
	$('.gr').attr('src', 'img/chart/gr.png');
	$('.m').attr('src', 'img/chart/m.png');
	$('.f').attr('src', 'img/chart/f.png');
	let selected = 'img/chart/' + type + '_selected.png';
	$('#btn_' + suffix).attr('src', selected);
}

function showMapping(index, suffix, type){
	select_mapping_button(suffix, type);
	mapping_result = '';
	let h1_start = `<h1>`;
	let h1_end = `</h1>`;
	let br = `<br/>`;
	let hr = `<hr/>`;
	for(var j=0; j < music[index].packs.length; j++){
		mapping_result += h1_start + music[index].packs[j].name + h1_end;
		mapping_result += map_songs_format(music[index].packs[j].arr);
		mapping_result += br + hr;
	}
	$('#mapping_content').html(mapping_result);
}

function generateSongIdsWithPrefix(arr, lang, year, type){
	let prefix = lang + '_' + year + '_' + type + '_';
	let audioPath = 'audio/' + lang + '/' + year + '/' + type + '/';
	let imgPath = 'img/' + lang + '/' + year + '/' + type + '/';
	let id;
	for(var i=1; i <= arr.length; i++){
		id = 'Song (' + i + ')';
		arr[i-1].id = prefix + id;
		arr[i-1].audioPath = audioPath + id;
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generateSongIdsByPaths(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function generateSongIdsImgGroup(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generatePathsBySongName(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].audioPath = audioPath + arr[i-1].group;
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function map_songs_format(arr){
	arr = arr.filter(song => !song.ignore);
	let h2_start = `<h2 style='margin-bottom: -20px;'>`;
	let h2_end = `</h2>`;
	let h3_start = `<h3 style='font-family: serif; margin-left: 30px;' >`;
	let h3_end = `</h3>`;
	let div_start = `<div>`;
	let div_end = `</div>`;
	let br = `<br/>`;
	//let img_start = `<img width="300" height="300" src="`;
	let img_end = `.jpg" />`;
	let img_play_start = `<img class='pointer onhover' width="30" height="30" src="img/navi/play.png" onclick="playSong('`;
	let img_play_middle = `')" id='`;
	let img_play_end = `'" />`;
	let space = '&nbsp;';
	songs_to_map = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let curr_group = songs_to_map[0].group;
	//let result = img_start + songs_to_map[0].imgPath + img_end + br
	let result = h2_start + curr_group + ':' + h2_end + h3_start;
	let id;
	for(let i = 0; i < songs_to_map.length; i++){
		id = songs_to_map[i].id.replace(' ', '_').replace('(', '').replace(')', '');
		if(curr_group != songs_to_map[i].group){
			curr_group = songs_to_map[i].group;
			result += h3_end + h2_start + songs_to_map[i].group + ':' + h2_end 
			+ h3_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id
			+ img_play_middle + id + img_play_end + div_end;
		} else {
			result += div_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id 
			+ img_play_middle + id + img_play_end
			+ div_end;
		}
	}
	result += h3_end;
	return result;
}

let last_song_id;
let is_playing = false;
function playSong(audioPath, id){
	if(id == last_song_id){
		if(is_playing){
			audio.pause();
			$('#' + id).attr('src', 'img/navi/play.png');
			is_playing = false;
		} else {
			audio.play();
			$('#' + id).attr('src', 'img/navi/pause.png');
			is_playing = true;
		}
	} else {
		if(audio){
			audio.pause();
		}
		$('#' + last_song_id).attr('src', 'img/navi/play.png');
		last_song_id = id;
		is_playing = true;
		$('#' + id).attr('src', 'img/navi/pause.png');
		audio = new Audio(audioPath + '.mp3');
		audio.play();
	}
}

function getGroupNamesSorted(){
	let group_names = removeDuplicates(songs.map(item=>item.group)).sort();
	return group_names;
}

function showGroupNames(){
	songs_backup = songs;
	let group_names = getGroupNamesSorted();
	
	let tag_1 = `<h3><label class='checkbox-google'><input class='group_item' checked id='group_`;
	let tag_2 = `' type='checkbox' onchange='skipGroup(this,"`;
	let tag_3 = `");'><span class='checkbox-google-switch'></span></label> `;
	let tag_4 =	`</h3>`;
	let result = '';
	for(let i = 0; i < group_names.length; i++){
		result += tag_1 + i + tag_2 + group_names[i].replace("'", "#") + tag_3 + group_names[i] + tag_4;
	}
	$('#package_content').html(result);
	$('#package_content').show();
	toggleLearn();
}

function hide_navi_icons(){
	$('#map').hide();
	$('#mirror').hide();
	$('.settings').hide();
	
	$('#sec_15').show();
	$('#back').show();
}

let gr_package_names = [];
let package_names;

function show_packages(num){
	for(var i=1; i <= num; i++){
		if(package_names[i-1]){
			$('#package_' + i).attr("src", 'img/package/' + package_names[i-1] + ".png");
		} else {
			$('#package_' + i).attr("src", 'img/package/' + i + ".png");
		}
		$('#package_' + i).show();
	}
}

function package_num(num){
	$('#current_pack').show();
	$('#current_pack').attr('src', $('#package_' + num).attr('src'));
	$('.package').hide();
	setPathsByPack(num);
	showGroupNames();
}

function setPaths(artist_type, package_num, genre){
		let songs_str = lang + '_' + year;
			audioPath = 'audio/' + lang + '/' + year + '/';
			imgPath = 'img/' + lang + '/' + year + '/';
		if(genre){
			songs_str += '_' + genre;
			audioPath += genre + '/';
			imgPath += genre + '/';
		}
		if(artist_type){
			songs_str += '_' + artist_type;
			audioPath += artist_type + '/';
			imgPath += artist_type + '/';
		}
		if(package_num){
			songs_str += '_' + package_num;
			audioPath += package_num + '/';
			imgPath += package_num + '/';
		}
		songs = generateSongIds(eval(songs_str));
		answers = songs.map(item=>item.group);
		finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
		$('#total').html(songs.length);
		shuffle(songs);
}

function setPathsByPack(num){
	let arr = generateSongIds(eval(lang + '_' + year + '_' + artist_type));
	songs = arr.filter(song => song.pack == num && !song.ignore);
	songs.forEach(song => {
		song.audioPath = 'audio/' + lang + '/' + year + '/' + artist_type + '/' + song.id;
		song.imgPath = 'img/' + lang + '/' + year + '/' + artist_type + '/' + song.group;
	});
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	shuffle(songs);
}
	
function setMusicalAlphabet(){
	let result = [];
	let arr = generateSongIds(eval(lang + '_' + year + '_gr'));
	let arr_pack;
	audioPath = 'audio/' + lang + '/' + year + '/gr/';
	imgPath = 'img/' + lang + '/' + year + '/gr/';
	for(let i = 1; i <= gr_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Группа', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_m'));
	audioPath = 'audio/' + lang + '/' + year + '/m/';
	imgPath = 'img/' + lang + '/' + year + '/m/';
	for(let i = 1; i <= m_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнитель', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_f'));
	audioPath = 'audio/' + lang + '/' + year + '/f/';
	imgPath = 'img/' + lang + '/' + year + '/f/';
	for(let i = 1; i <= f_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнительница', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	result = result.flat();
	shuffle(result);
	songs = result.slice(0, 20);
	answers = songs.map(item=>item.group);
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	showGroupNames();
}
	
function setMusicalAlphabetPack(arr, type, audioPath, imgPath){
	shuffle(arr);
	arr = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let group = arr[0].group;
	let result = [];
	result.push(arr[0]);
	for(let i = 1; i < arr.length; i++){
		if(group == arr[i].group){
			continue;
		} else {
			group = arr[i].group;
			result.push(arr[i]);
		}
	}
	result.forEach(song => {
		song.letter = Array.from(song.group)[0];
		song.type = type;
		song.audioPath = audioPath + song.id;
		song.imgPath = imgPath + song.group;
	});
	return result;
}

function generateSongIds(arr){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
	}
	return arr;
}

let back;
let expressMode = false;
let generateSongs;
let generateArr;
let generateAudioPath;
let generateImgPath;

function setup(){
	lang = 'ru';
	year = '2010';
	artist_type = 'm';
	modeToggle = toggleArtist;
	setMedia = setAudio;
	rightAnswer = rightAnswer_RU;
	count_time();
	package_names = ru_2010_m_icon;
	show_packages(package_names.length);
	document.body.scrollTop = document.documentElement.scrollTop = 0;
	useUrlParam();
}

let pack_num;
let year_url = 'https://sunquiz.netlify.app/2010';

function useUrlParam() {
	var url_string = window.location.href; 
	var url = new URL(url_string);
	pack_num = url.searchParams.get("pack");
	if(pack_num){
		package_num(pack_num);
	}
	back = back_to_browser;
}

function back_to_browser(){
	window.location.href = year_url;
}

function back_to_current_pack(){
	back = back_to_browser;
	$('#mapping_content').hide();
	$('#sec_15_hist').hide();
	song_stop();
	$('#map').show();
	package_num(pack_num);
}

function song_stop() {
	if(audio){
		audio.pause();
		audio = null;
	}
}