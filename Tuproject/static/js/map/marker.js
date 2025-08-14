window.addEventListener("DOMContentLoaded", function () {
    // Autocomplete
    new Autocomplete("search", {
      delay: 1000,
      selectFirst: true,
      howManyCharacters: 2,
  
      onSearch: function ({ currentValue }) {
        const api = `https://nominatim.openstreetmap.org/search?format=geojson&limit=5&q=${encodeURI(
          currentValue
        )}`;
  
        /**
         * Promise
         */
        return new Promise((resolve) => {
          fetch(api)
            .then((response) => response.json())
            .then((data) => {
              resolve(data.features);
            })
            .catch((error) => {
              console.error(error);
            });
        });
      },
  
      // nominatim
      onResults: ({ currentValue, matches, template }) => {
        const regex = new RegExp(currentValue, "i");
        // checking if we have results if we don't
        // take data from the noResults method
        return matches.length === 0
          ? template
          : matches
              .map((element) => {
                return `
                              <li class="loupe" role="option">
                                  ${element.properties.display_name.replace(
                                    regex,
                                    (str) => `<b>${str}</b>`
                                  )}
                              </li> `;
              })
              .join("");
      },  
  
      onSubmit: ({ object }) => {
        const { display_name } = object.properties;
        const cord = object.geometry.coordinates;
        // custom id for marker
        const customId = Math.random();
    
        const marker = L.marker([cord[1], cord[0]], {
          title: display_name,
          id: customId
        });
    
        marker.addTo(map).bindPopup(display_name);
    
        map.setView([cord[1], cord[0]], 8);
    
        map.eachLayer(function (layer) {
          if (layer.options && layer.options.pane === "markerPane") {
            if (layer.options.id !== customId) {
              map.removeLayer(layer);
            }
          }
        });
      }
    });
   
  
    onSelectedItem: ({ index, element, object }) => {
      console.log("onSelectedItem:", index, element, object);
    };
  
    // the method presents no results
    noResults: ({ currentValue, template }) =>
      template(`<li>No results found: "${currentValue}"</li>`);
  });
  
  // Cấu hình bản đồ
  let config = {
    minZoom: 7,
    maxZoom: 18,
    fullscreenControl: true
  };
  
  // Độ phóng đại khi bản đồ được mở
  const zoom = 18;
  
  // Tọa độ Trường
  const lat = 10.796501883372228;
  const lng = 106.66680416611385;
  
  // Khởi tạo bản đồ
  const map = L.map("map", config).setView([lat, lng], zoom);
  map.attributionControl.setPrefix(false);
  
  // Được dùng để tải và trình các layer trên bản đồ
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="#">LT GIS</a> cơ bản'
  }).addTo(map);
  
  map
    .locate({
      setView: true,
      enableHighAccuracy: true
    })
  .on("locationfound", (e) => {
      // marker
      const marker = L.marker([e.latitude, e.longitude]).bindPopup(
        "Đang ở đây nè má :V :)"
      );
      // circle
      const circle = L.circle([e.latitude, e.longitude], {
        radius: 50000,  // Thử đặt bán kính 50km để xem có hiển thị không
        weight: 2,
        color: "red",
        fillColor: "red",
        fillOpacity: 0.1
      });
      map.addLayer(marker);
      map.addLayer(circle);
      console.log("Vòng tròn đã được thêm vào map:", circle);
    })
    .on("locationerror", (e) => {
      alert("Location access denied.");
    });
  
  ////1 Tùy biến marker và nội dung của popup maker
  const funny = L.icon({
    iconUrl: "https://cntt.pmk.io.vn/ts-map-pin.png",
    iconSize: [50, 58],
    iconAnchor: [20, 58],
    popupAnchor: [0, -60]
  });
  const customPopup =
    '<iframe width="560" height="315" src="https://www.youtube.com/embed/gkzwCZA4Z_A"' +
    ' title="YouTube video player" frameborder="0"' +
    ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"' +
    ' allowfullscreen></iframe>';
  
  const customOptions = {
    maxWidth: "auto",
    className: "customPopup"
  };
  
  L.marker([lat, lng], {
    icon: funny
  })
    .bindPopup(customPopup, customOptions)
    .addTo(map);
  
  //   Thêm mô tả cho bản đồ
  const legend = L.control({ position: "bottomleft" });
  legend.onAdd = function () {
    let div = L.DomUtil.create("div", "description");
    L.DomEvent.disableClickPropagation(div);
    const text =
      "<b>Thu Điếu - Nguyễn Khuyến</b></br>" +
      "Ao thu lạnh lẽo nước trong veo,</br>" +
      "Một chiếc thuyền câu bé tẻo teo.</br>" +
      "Sóng biếc theo làn hơi gợn tí,</br>" +
      "Lá vàng trước gió sẽ đưa vèo.</br>" +
      "Tầng mây lơ lửng trời xanh ngắt,</br>" +
      "Ngõ trúc quanh co khách vắng teo.</br>" +
      "Tựa gối, ôm cần lâu chẳng được,</br>" +
      "Cá đâu đớp động dưới chân bèo.</br>";
    div.insertAdjacentHTML("beforeend", text);
    return div;
  };
  
  legend.addTo(map);