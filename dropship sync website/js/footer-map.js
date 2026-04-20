function initFooterMap() {
  const location = { lat: 28.6139, lng: 77.2090 }; // New Delhi

  const map = new google.maps.Map(document.getElementById("footer-map"), {
    center: location,
    zoom: 14,
    disableDefaultUI: false,
  });

  new google.maps.Marker({
    position: location,
    map: map,
    title: "Our Office Location",
  });
}
