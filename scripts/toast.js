export function showToast(message, type = 'success') {
    // 1. Get the container element
    const container = document.getElementById('toast-container');

    // 2. Create the toast div
    const toast = document.createElement('div');
    toast.classList.add('toast', type);
    toast.innerText = message;

    // 3. Append to container
    container.appendChild(toast);

    // 4. Automatically trigger fade-out and remove the element
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.5s ease-out forwards';

        // Wait for the fadeOut animation to finish before removing from DOM
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000); // Visible for 3 seconds
}
