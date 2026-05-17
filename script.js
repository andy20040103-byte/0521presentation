window.scrollToNext = function(targetId) {
    const target = document.getElementById(targetId);
    if(target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Scroll Animations ---
    const faders = document.querySelectorAll('.fade-in:not(.locked-content)');
    const appearOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // Helper to unlock content
    function unlockStage(stageClass, button) {
        const elements = document.querySelectorAll('.' + stageClass);
        elements.forEach(el => {
            el.classList.add('unlocked');
            // Add to observer if it's a fade-in section that was just unlocked
            if (el.classList.contains('fade-in')) {
                appearOnScroll.observe(el);
            }
        });
        
        // Show continue button
        if (button) {
            button.classList.remove('hidden');
        }
    }

    // --- Quiz 1 & 3: Single Choice Logic ---
    const singleChoiceQuizzes = ['quiz1', 'quiz3'];
    
    singleChoiceQuizzes.forEach(quizId => {
        const container = document.getElementById(quizId);
        if(!container) return;
        
        const options = container.querySelectorAll('.option-btn');
        const feedback = container.querySelector('.quiz-feedback');
        const continueBtn = container.querySelector('.continue-btn');
        const unlockTarget = container.getAttribute('data-unlock');
        let answered = false;

        options.forEach(btn => {
            btn.addEventListener('click', function() {
                if(answered) return; 
                
                const isCorrect = this.getAttribute('data-correct') === 'true';
                
                if(isCorrect) {
                    answered = true;
                    options.forEach(opt => {
                        if(opt.getAttribute('data-correct') === 'true') {
                            opt.classList.add('correct');
                        } else {
                            opt.classList.add('incorrect');
                            opt.style.opacity = '0.5';
                        }
                    });
                    feedback.classList.remove('hidden');
                    feedback.classList.add('success');
                    unlockStage(unlockTarget, continueBtn);
                } else {
                    // Just show wrong answer state, don't lock them out
                    this.classList.add('incorrect');
                    this.style.backgroundColor = '#fee2e2';
                    this.style.borderColor = '#ef4444';
                }
            });
        });
    });

    // --- Quiz 2: Multi-Select Logic ---
    const quiz2 = document.getElementById('quiz2');
    if(quiz2) {
        const options = quiz2.querySelectorAll('.option-btn');
        const submitBtn = document.getElementById('quiz2-submit');
        const feedback = quiz2.querySelector('.quiz-feedback');
        const continueBtn = quiz2.querySelector('.continue-btn');
        const unlockTarget = quiz2.getAttribute('data-unlock');
        let answered = false;

        options.forEach(btn => {
            btn.addEventListener('click', function() {
                if(answered) return;
                this.classList.toggle('selected');
                
                // Clear previous wrong state if they try again
                this.classList.remove('incorrect');
                this.style.backgroundColor = '';
                this.style.borderColor = '';
            });
        });

        submitBtn.addEventListener('click', function() {
            if(answered) return;
            
            const anySelected = Array.from(options).some(opt => opt.classList.contains('selected'));
            if(!anySelected) {
                alert('請至少選擇一個選項！');
                return;
            }

            let allCorrect = true;

            options.forEach(opt => {
                const isSelected = opt.classList.contains('selected');
                const isCorrectAnswer = opt.getAttribute('data-correct') === 'true';

                if(isCorrectAnswer && !isSelected) {
                    allCorrect = false;
                }
                if(!isCorrectAnswer && isSelected) {
                    allCorrect = false;
                }
            });

            if(allCorrect) {
                answered = true;
                submitBtn.disabled = true;
                
                options.forEach(opt => {
                    const isCorrectAnswer = opt.getAttribute('data-correct') === 'true';
                    opt.classList.remove('selected');
                    if(isCorrectAnswer) {
                        opt.classList.add('correct');
                    } else {
                        opt.style.opacity = '0.5';
                    }
                });

                feedback.classList.remove('hidden');
                feedback.classList.remove('error');
                feedback.classList.add('success');
                unlockStage(unlockTarget, continueBtn);
            } else {
                // Highlight wrong ones
                options.forEach(opt => {
                    if(opt.classList.contains('selected') && opt.getAttribute('data-correct') === 'false') {
                        opt.classList.add('incorrect');
                        opt.style.backgroundColor = '#fee2e2';
                        opt.style.borderColor = '#ef4444';
                    }
                });
                alert('答案不完全正確，請再試一次！');
            }
        });
    }
});
