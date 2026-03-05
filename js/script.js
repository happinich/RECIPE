document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generateBtn');
    const foodInput = document.getElementById('foodInput');
    const loadingState = document.getElementById('loadingState');
    const resultSection = document.getElementById('resultSection');
    const recipeImage = document.getElementById('recipeImage');
    const recipeTitle = document.getElementById('recipeTitle');
    const recipeSteps = document.getElementById('recipeSteps');
    const loadingText = document.getElementById('loadingText');
    const recipeTags = document.getElementById('recipeTags');
    const triviaText = document.getElementById('triviaText');
    const splashModal = document.getElementById('splashModal');
    const closeSplash = document.getElementById('closeSplash');

    // Splash Modal Logic
    if (sessionStorage.getItem('splashShown')) {
        splashModal.style.display = 'none';
    }

    closeSplash.addEventListener('click', () => {
        splashModal.style.opacity = '0';
        splashModal.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
            splashModal.style.display = 'none';
            sessionStorage.setItem('splashShown', 'true');
        }, 500);
    });

    const koreanDishes = [
        "불고기", "비빔밥", "김치찌개", "된장찌개", "떡볶이",
        "잡채", "갈비찜", "제육볶음", "해물파전", "닭갈비",
        "순두부찌개", "냉면", "보쌈", "육개장", "김밥",
        "칼국수", "감자탕", "부대찌개", "삼겹살", "삼계탕"
    ];

    // Shuffle and pick 6 random dishes
    function displayRandomTags() {
        const shuffled = koreanDishes.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 6);

        recipeTags.innerHTML = '';
        selected.forEach(dish => {
            const tag = document.createElement('div');
            tag.className = 'recipe-tag';
            tag.textContent = dish;
            tag.addEventListener('click', () => {
                foodInput.value = dish;
                handleGenerate();
            });
            recipeTags.appendChild(tag);
        });
    }

    displayRandomTags();

    const cookingTrivia = [
        "꿀은 유효기간이 없는 유일한 식품입니다.",
        "레몬 하나에는 딸기 한 알보다 많은 당분이 들어있습니다.",
        "사과는 물에 뜹니다. 25%가 공기로 이루어져 있기 때문이죠.",
        "초콜릿은 한때 화폐로 사용되기도 했습니다.",
        "바나나는 허브의 일종입니다.",
        "냉장고에 넣은 토마토는 맛과 향이 사라집니다.",
        "가장 비싼 향신료는 사프란입니다.",
        "소금을 넣으면 쓴맛이 줄어들고 단맛이 강조됩니다.",
        "우유를 끓일 때 찬물을 한 방울 넣으면 넘치는 것을 방지할 수 있습니다.",
        "마늘은 으깬 후 10분 정도 두어야 알리신 성분이 활성화됩니다.",
        "고기를 구울 때 자주 뒤집으면 육즙이 빠져나간다는 말은 근거가 부족합니다.",
        "양파를 썰 때 껌을 씹으면 눈물이 덜 납니다.",
        "달걀이 신선한지 보려면 물에 넣어보세요. 가라앉으면 신선한 것입니다.",
        "파인애플에는 단백질 분해 효소인 브로멜라인이 있어 고기를 연하게 만듭니다.",
        "커피 생두는 사실 씨앗입니다.",
        "흰 설탕보다 흑설탕이 더 건강하다는 것은 편견입니다.",
        "밥을 지을 때 식초 한 방울을 넣으면 밥이 훨씬 하얗고 윤기가 납니다.",
        "감자는 어두운 곳에 보관해야 독성 물질인 솔라닌 생성을 막을 수 있습니다.",
        "와사비는 사실 항균 작용이 뛰어나 생선회와 잘 어울립니다.",
        "세계에서 가장 매운 고추는 '캐롤라이나 리퍼'입니다.",
        "참기름은 발연점이 낮아 볶음 요리의 마지막에 넣는 것이 좋습니다.",
        "미역국에 파를 넣지 않는 이유는 파의 성분이 미역의 칼슘 흡수를 방해하기 때문입니다.",
        "두부의 유통기한이 지나도 개봉 전이라면 며칠 더 먹을 수 있습니다.",
        "딸기는 장미과 식물에 속합니다.",
        "당근을 기름에 볶으면 비타민 A 흡수율이 8배나 높아집니다.",
        "표고버섯은 햇볕에 말리면 비타민 D가 풍부해집니다.",
        "시금치는 살짝 데쳐 먹어야 결석을 유발하는 옥살산을 줄일 수 있습니다.",
        "식초는 생선의 비린내를 잡는 데 탁월합니다.",
        "빵을 보관할 때는 냉장실보다 냉동실이 낫습니다.",
        "남은 맥주로 튀김 반죽을 하면 훨씬 바삭해집니다.",
        "고추장은 오래될수록 맛이 깊어지지만 곰팡이는 주의해야 합니다.",
        "된장은 끓일수록 암 예방 효과가 높아진다는 연구 결과가 있습니다.",
        "무에는 소화 무소인 디아스타아제가 많아 소화를 돕습니다.",
        "배는 고기를 연하게 만드는 천연 연육제 역할을 합니다.",
        "우유에 설탕을 넣으면 영양소 파괴를 막을 수 있습니다.",
        "생강은 비린내를 잡고 살균 효과가 있습니다.",
        "마요네즈는 달걀노른자, 기름, 식초를 섞어 만듭니다.",
        "케첩은 원래 생선 소스로 시작되었습니다.",
        "고구마는 껍질째 먹는 것이 영양소 섭취에 더 좋습니다.",
        "브로콜리는 줄기 부분에 영양소가 더 많습니다.",
        "홍차와 녹차는 같은 잎에서 만들어집니다.",
        "오이는 90% 이상이 수분입니다.",
        "아보카도는 과일 중에서 가장 영양가가 높은 것으로 기네스북에 올랐습니다.",
        "키위는 고기를 연하게 만드는 효과가 파인애플보다 강력합니다.",
        "고추의 매운맛 성분인 캡사이신은 엔도르핀을 생성해 기분을 좋게 만듭니다.",
        "청양고추는 한국에서 개발된 품종입니다.",
        "들기름은 오메가-3가 매우 풍부하지만 쉽게 산패됩니다.",
        "와인은 잔의 1/3만 채우는 것이 향을 즐기기에 가장 좋습니다.",
        "스테이크를 구운 후 5분 정도 기다리는 '레스팅'을 해야 육즙이 고루 퍼집니다.",
        "라면 물이 끓기 전 스프를 넣으면 끓는점이 높아져 면이 더 빨리 익습니다."
    ];

    let isGenerating = false;

    // Trigger generation on Enter key
    foodInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleGenerate();
        }
    });

    generateBtn.addEventListener('click', handleGenerate);

    async function handleGenerate() {
        const query = foodInput.value.trim();

        if (!query) {
            animateError(foodInput);
            return;
        }

        if (isGenerating) return;

        isGenerating = true;

        // UI Updates for Loading Phase
        hideResult();
        showLoading("AI가 레시피를 구상하고 있습니다...");
        generateBtn.classList.add('disabled');
        generateBtn.style.pointerEvents = 'none';

        try {
            // STEP 1: Call Backend to generate Prompt & Recipe via Gemini, then image via Nano Banana Pro
            showLoading(`"${query}"에 어울리는 스케치 노트를 스케치중입니다...`);

            const selectedLang = document.querySelector('input[name="imgLang"]:checked').value;

            const response = await fetch('api/generate.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    food: query,
                    lang: selectedLang
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || '레시피 생성 중 오류가 발생했습니다.');
            }

            // UI Updates for Success Phase
            displayResult(data.data.title, data.data.recipeText, data.data.imageUrl);

        } catch (error) {
            console.error(error);
            alert(`오류: ${error.message}`);
        } finally {
            hideLoading();
            isGenerating = false;
            generateBtn.classList.remove('disabled');
            generateBtn.style.pointerEvents = 'auto';
        }
    }

    // UI Helper Functions
    function showLoading(text) {
        loadingText.innerHTML = text;
        const randomTrivia = cookingTrivia[Math.floor(Math.random() * cookingTrivia.length)];
        triviaText.innerHTML = `요리 상식: ${randomTrivia}`;
        loadingState.classList.remove('hidden');
    }

    function hideLoading() {
        loadingState.classList.add('hidden');
    }

    function hideResult() {
        resultSection.classList.add('hidden');
        resultSection.classList.remove('scale-in');
    }

    function displayResult(title, text, imgSrc) {
        // Parse simple markdown-like elements
        let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formattedText = formattedText.replace(/\n/g, '<br>');

        // If there are lists starting with * or -
        formattedText = formattedText.replace(/(\*|-)\s(.*)/g, '<li>$2</li>');
        formattedText = formattedText.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

        recipeTitle.textContent = title;
        recipeSteps.innerHTML = `<p>${formattedText}</p>`;

        // Handle Image loading smoothly
        recipeImage.style.opacity = '0';
        recipeImage.onload = () => {
            recipeImage.style.opacity = '1';
        };
        recipeImage.src = imgSrc;

        resultSection.classList.remove('hidden');
        resultSection.classList.add('scale-in');
    }

    function animateError(element) {
        element.style.border = '2px solid red';
        element.classList.add('shake');

        setTimeout(() => {
            element.style.border = '';
            element.classList.remove('shake');
            element.placeholder = "음식 이름을 꼭 입력해주세요!";
        }, 500);
    }
});
