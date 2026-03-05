document.addEventListener('DOMContentLoaded', () => {
    const galleryGrid = document.getElementById('galleryGrid');
    const loader = document.getElementById('galleryLoader');

    async function loadGallery() {
        try {
            const response = await fetch('api/get_recipes.php');
            const data = await response.json();

            loader.style.display = 'none';

            if (!response.ok || !data.success) {
                throw new Error(data.error || '레시피를 불러오는데 실패했습니다.');
            }

            if (data.data.length === 0) {
                galleryGrid.innerHTML = `
                    <div class="empty-gallery glass-panel scale-in">
                        <p>앗! 아직 누군가 생성한 즐거운 레시피가 없어요😲.</p>
                        <p>첫 번째 크리에이터가 되어보세요!</p>
                        <a href="index.html" class="primary-btn" style="display: inline-block; margin-top: 1rem; text-decoration: none;">레시피 생성하러 가기</a>
                    </div>
                `;
                return;
            }

            // Populate Gallery
            data.data.forEach((recipe, index) => {
                const delay = (index * 0.1).toFixed(1);
                const card = document.createElement('a');
                card.href = `view.html?id=${recipe.id}`;
                card.className = `gallery-card glass-panel fade-in`;
                card.style.animationDelay = `${delay}s`;

                card.innerHTML = `
                    <img src="${recipe.image_url}" alt="${recipe.title}" class="gallery-image" loading="lazy">
                    <div class="gallery-info">
                        <h3>${recipe.title}</h3>
                        <p>${new Date(recipe.created_at).toLocaleDateString()}</p>
                    </div>
                `;

                galleryGrid.appendChild(card);
            });

        } catch (error) {
            console.error(error);
            loader.style.display = 'none';
            galleryGrid.innerHTML = `
                <div class="empty-gallery glass-panel scale-in" style="border-color: red;">
                    <p>데이터를 불러오는 중 오류가 발생했습니다: ${error.message}</p>
                </div>
            `;
        }
    }

    // Initialize fetching
    loadGallery();
});
