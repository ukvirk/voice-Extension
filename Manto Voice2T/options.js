document.getElementById('ask').addEventListener('click', () => {
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then((stream) => {
      // Stop the stream immediately, we just wanted the permission
      stream.getTracks().forEach(track => track.stop());
      alert('✅ Permission Granted! You can now use Alt+R on any page.');
      window.close();
    })
    .catch((err) => {
      console.error('Permission denied:', err);
      alert('❌ Permission Denied. Please check your browser settings.');
    });
});