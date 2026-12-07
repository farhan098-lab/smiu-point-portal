/* =========================================================
   SMIU Point Portal - Main Script
   JavaScript (Lab 08) + jQuery (Lab 09/11)
   Everything runs after the page has loaded.
   ========================================================= */

$(document).ready(function () {

    /* =====================================================
       1. DATA (kept in a JavaScript array - no database)
       ===================================================== */
    const routes = [
        {
            id: 1,
            name: "Route 1 - Gulshan Express",
            area: "Gulshan/Johar",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAi0atFs8imAOS-H2USpK9kw2xsiDUImZPMksD0FPyUQ&s=10",
            stops: ["Gulshan Chowrangi", "NIPA", "Maskan", "Karsaz", "SMIU Campus"],
            pickupTime: "7:00 AM",
            returnTime: "3:30 PM",
            fee: 3500,
            seats: 12
        },
        {
            id: 2,
            name: "Route 2 - Johar Link",
            area: "Gulshan/Johar",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAi0atFs8imAOS-H2USpK9kw2xsiDUImZPMksD0FPyUQ&s=10",
            stops: ["Johar Mor", "Johar Chowrangi", "Millennium Mall", "Shahrah-e-Faisal", "SMIU Campus"],
            pickupTime: "6:50 AM",
            returnTime: "3:30 PM",
            fee: 3800,
            seats: 4
        },
        {
            id: 3,
            name: "Route 3 - North Nazimabad",
            area: "North Nazimabad",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6ImrCJN1ekPNGiIJ13JRUG1tivprnRFnHozPdcgRknA&s=10",
            stops: ["Five Star Chowrangi", "Hyderi", "Board Office", "Nazimabad No. 7", "SMIU Campus"],
            pickupTime: "6:45 AM",
            returnTime: "3:30 PM",
            fee: 3200,
            seats: 8
        },
        {
            id: 4,
            name: "Route 4 - Nazimabad Shuttle",
            area: "North Nazimabad",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6ImrCJN1ekPNGiIJ13JRUG1tivprnRFnHozPdcgRknA&s=10",
            stops: ["Nazimabad Chowrangi", "Golimar", "Lasbela", "Guru Mandir", "SMIU Campus"],
            pickupTime: "6:30 AM",
            returnTime: "3:30 PM",
            fee: 3000,
            seats: 0
        },
        {
            id: 5,
            name: "Route 5 - Clifton Coastal",
            area: "Clifton/DHA",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDWWDyiEj1H_RHlDE7jctKouXXhpDxooKR2xVcTSECIw&s=10",
            stops: ["Teen Talwar", "Do Talwar", "Boat Basin", "Metropole", "SMIU Campus"],
            pickupTime: "7:15 AM",
            returnTime: "3:30 PM",
            fee: 4000,
            seats: 10
        },
        {
            id: 6,
            name: "Route 6 - DHA Connector",
            area: "Clifton/DHA",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDWWDyiEj1H_RHlDE7jctKouXXhpDxooKR2xVcTSECIw&s=10",
            stops: ["Khayaban-e-Ittehad", "Bukhari Commercial", "Phase 2 Extension", "Korangi Road", "SMIU Campus"],
            pickupTime: "7:10 AM",
            returnTime: "3:30 PM",
            fee: 4200,
            seats: 3
        }
    ];

    /* =====================================================
       2. VARIABLES
       const = never reassigned, let = value changes later
       ===================================================== */
    const AC_CHARGE = 1500;       // extra fee for AC bus
    let selectedRoute = null;     // route the student picked
    let currentArea = "all";      // active area filter


    /* =====================================================
       3. HELPER FUNCTIONS (these RETURN a value)
       ===================================================== */

    // Returns the final monthly fee (base fee + AC charge if chosen)
    function calculateTotalFee(baseFee, isAC) {
        let total = baseFee;
        if (isAC && baseFee > 0) {
            total = total + AC_CHARGE;
        }
        return total;
    }

    // Returns a number formatted as rupees, e.g. 3500 -> "Rs. 3,500"
    function formatRupees(amount) {
        return "Rs. " + amount.toLocaleString("en-PK");
    }

    // Returns true if the email looks like name@domain.com
    function isValidEmail(email) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(email);
    }

    // Returns a random pass ID, e.g. "SMIU-R3-4821"
    function generatePassId(routeId) {
        const randomNumber = Math.floor(1000 + Math.random() * 9000);
        return "SMIU-R" + routeId + "-" + randomNumber;
    }

    // Returns the route object that matches the given id
    function findRouteById(routeId) {
        return routes.find(function (route) {
            return route.id === routeId;
        });
    }


    /* =====================================================
       4. DISPLAY ROUTE CARDS (function WITH a parameter)
       Builds one Bootstrap card per route and appends it.
       ===================================================== */
    function displayRoutes(routeList) {
        const $container = $("#routeContainer");   // ID selector
        $container.empty();

        // No matching routes -> show a small warning
        if (routeList.length === 0) {
            $container.append('<div class="col-12"><div class="alert alert-warning mb-0">No routes match your search.</div></div>');
            return;
        }

        routeList.forEach(function (route) {
            const isFull = route.seats === 0;
            const isSelected = selectedRoute !== null && selectedRoute.id === route.id;

            // Seat badge colour: red = full, yellow = few seats, green = plenty
            let seatClass = "text-bg-success";
            if (isFull) {
                seatClass = "text-bg-danger";
            } else if (route.seats <= 5) {
                seatClass = "text-bg-warning";
            }

            // Button text depends on the state of the route
            let buttonText = "Select Route";
            if (isFull) {
                buttonText = "Bus Full";
            } else if (isSelected) {
                buttonText = "✓ Selected";
            }

            const cardHtml = `
                <div class="col-12 col-md-6 route-col">
                    <div class="card route-card h-100 shadow-sm overflow-hidden ${isSelected ? "selected" : ""}" data-id="${route.id}">
                        <img class="card-img-top route-img">
                        <div class="card-body d-flex flex-column">
                            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                                <h5 class="card-title mb-0">${route.name}</h5>
                                <span class="badge text-bg-primary">${route.area}</span>
                            </div>
                            <p class="small mb-2"><strong>Stops:</strong> ${route.stops.join(" → ")}</p>

                            <button type="button" class="btn btn-sm btn-outline-secondary toggle-timing mb-2">Show Timings</button>
                            <div class="timing-box small mb-2">
                                🌅 Pickup: <strong>${route.pickupTime}</strong><br>
                                🌇 Return: <strong>${route.returnTime}</strong>
                            </div>

                            <p class="mb-1"><strong>Monthly Fee:</strong> ${formatRupees(route.fee)}</p>
                            <p class="mb-3"><strong>Seats Available:</strong>
                                <span class="badge ${seatClass}">${route.seats}</span>
                            </p>

                            <button type="button" class="btn btn-primary mt-auto select-btn"
                                    data-id="${route.id}" ${isFull ? "disabled" : ""}>${buttonText}</button>
                        </div>
                    </div>
                </div>`;

            // Turn the HTML into a jQuery object, then set the image with .attr()
            const $card = $(cardHtml);
            // if the online image fails to load, fall back to the local SVG picture
            $card.find("img").on("error", function () {
                $(this).off("error").attr("src", "images/route-" + route.area.split("/")[0].split(" ")[0].toLowerCase().replace("north","nazimabad") + ".svg");
            }).attr("src", route.image).attr("alt", route.name + " bus");   // "img" = tag selector
            $container.append($card);
        });

        // Effect: new cards fade in
        $container.children().hide().fadeIn(300);
    }


    /* =====================================================
       5. FILTER ROUTES (search text + area button)
       ===================================================== */
    function filterRoutes() {
        const searchText = $("#searchInput").val().toLowerCase().trim();

        const filteredRoutes = routes.filter(function (route) {
            const matchesArea = currentArea === "all" || route.area === currentArea;
            const routeText = (route.name + " " + route.stops.join(" ")).toLowerCase();
            const matchesSearch = routeText.includes(searchText);
            return matchesArea && matchesSearch;
        });

        displayRoutes(filteredRoutes);
    }


    /* =====================================================
       6. SELECT A ROUTE (function WITH a parameter)
       ===================================================== */
    function selectRoute(routeId) {
        const route = findRouteById(routeId);

        // Do nothing if route doesn't exist or the bus is full
        if (!route || route.seats === 0) {
            return;
        }

        selectedRoute = route;

        // Highlight only the chosen card (class selector + attribute selector)
        $(".route-card").removeClass("selected");
        $('.route-card[data-id="' + routeId + '"]').addClass("selected");

        // Reset all enabled buttons, then mark the chosen one
        $(".select-btn:not(:disabled)").text("Select Route");
        $('.select-btn[data-id="' + routeId + '"]').text("✓ Selected");

        updateSummary();

        // On phones/tablets the summary is below the cards, so scroll down to it
        if ($(window).width() < 992) {
            $("html, body").animate({ scrollTop: $("#summary").offset().top - 70 }, 600);
        }
    }


    /* =====================================================
       7. UPDATE THE SUMMARY BOX
       Uses .remove() to clear old details and .append() to add new ones
       ===================================================== */
    function updateSummary() {
        // Remove previous details
        $(".summary-item").remove();

        // Case 1: nothing selected -> reset the box
        if (selectedRoute === null) {
            $("#noRouteMsg").show();
            $("#mapLink").hide();
            $("#confirmBtn").prop("disabled", true);                      // .prop()
            $("#acUpgrade").prop("checked", false).prop("disabled", true);
            $("#modalRouteName").text("-");
            updateTotal();
            return;
        }

        // Case 2: a route is selected -> fill the box
        $("#noRouteMsg").hide();
        const $box = $("#summaryDetails");

        $box.append('<p class="summary-item mb-1"><strong>Route:</strong> ' + selectedRoute.name + '</p>');
        $box.append('<p class="summary-item mb-1"><strong>Area:</strong> ' + selectedRoute.area + '</p>');
        $box.append('<p class="summary-item mb-1"><strong>Timings:</strong> ' + selectedRoute.pickupTime + ' / ' + selectedRoute.returnTime + '</p>');
        $box.append('<p class="summary-item mb-1"><strong>Stops:</strong></p>');

        // Build the stops list one <li> at a time
        const $stopList = $('<ol class="summary-item stop-list small"></ol>');
        selectedRoute.stops.forEach(function (stop) {
            $stopList.append("<li>" + stop + "</li>");
        });
        $box.append($stopList);

        // Effect: details fade in
        $(".summary-item").hide().fadeIn(400);

        // .attr(): point the map link to the first stop of this route
        const mapUrl = "https://www.google.com/maps/search/?api=1&query=" +
                       encodeURIComponent(selectedRoute.stops[0] + ", Karachi");
        $("#mapLink").attr("href", mapUrl).attr("target", "_blank").show();

        // Enable controls
        $("#confirmBtn").prop("disabled", false);
        $("#acUpgrade").prop("disabled", false);
        $("#modalRouteName").text(selectedRoute.name);

        updateTotal();
    }


    /* =====================================================
       8. UPDATE THE LIVE TOTAL FEE
       ===================================================== */
    function updateTotal() {
        const isAC = $("#acUpgrade").is(":checked");               // :checked pseudo selector
        const baseFee = selectedRoute !== null ? selectedRoute.fee : 0;
        const total = calculateTotalFee(baseFee, isAC);

        $("#totalFee").text(formatRupees(total));

        // Effect: the total "pops" (grows then shrinks back)
        $("#totalFee").stop(true, true)
            .animate({ fontSize: "30px" }, 150)
            .animate({ fontSize: "24px" }, 150);
    }


    /* =====================================================
       9. CLEAR THE SELECTION
       ===================================================== */
    function clearSelection() {
        selectedRoute = null;
        $(".route-card").removeClass("selected");
        $(".select-btn:not(:disabled)").text("Select Route");
        updateSummary();
    }


    /* =====================================================
       10. FORM ERROR HELPERS
       ===================================================== */

    // Shows a red message under one input
    function showError(fieldId, message) {
        $("#" + fieldId).addClass("is-invalid");
        $("#" + fieldId + "Error").text(message);
    }

    // Removes all error messages from the form
    function clearErrors() {
        $(".error-msg").text("");
        $("#passForm .form-control").removeClass("is-invalid");
    }


    /* =====================================================
       11. ISSUE THE DIGITAL PASS (after a valid form)
       ===================================================== */
    function issuePass(studentName, studentEmail) {
        const isAC = $("#acUpgrade").is(":checked");
        const total = calculateTotalFee(selectedRoute.fee, isAC);
        const passId = generatePassId(selectedRoute.id);

        // Fill the alert using .text() (safe for user input)
        $("#passId").text(passId);
        $("#passName").text(studentName);
        $("#passEmail").text(studentEmail);
        $("#passRoute").text(selectedRoute.name);
        $("#passBusType").text(isAC ? "AC Bus" : "Standard Bus");
        $("#passFee").text(formatRupees(total));

        // One seat is now booked
        selectedRoute.seats = selectedRoute.seats - 1;

        // Close the modal and reset the form
        bootstrap.Modal.getOrCreateInstance(document.getElementById("passModal")).hide();
        document.getElementById("passForm").reset();

        // Reset selection and redraw cards (to show updated seats)
        clearSelection();
        filterRoutes();

        // After the modal has fully closed, show the alert and scroll to it
        $("#passModal").one("hidden.bs.modal", function () {
            $("#passAlert").fadeIn(500);
            $("html, body").animate({ scrollTop: $("#passAlert").offset().top - 80 }, 600);
        });
    }


    /* =====================================================
       12. EVENTS
       ===================================================== */

    // --- CLICK: "Find Your Route" smoothly scrolls to routes (.animate effect)
    $("#findRouteBtn").on("click", function (e) {
        e.preventDefault();
        $("html, body").animate({ scrollTop: $("#routes").offset().top - 70 }, 700);
    });

    // --- CLICK: close the mobile menu after tapping a nav link
    $(".nav-link").on("click", function () {
        const menu = document.getElementById("navMenu");
        if (menu.classList.contains("show")) {
            bootstrap.Collapse.getOrCreateInstance(menu).hide();
        }
    });

    // --- CLICK: dark mode toggle (my extra feature)
    // "html" is a TAG selector; .attr() switches Bootstrap's colour theme
    $("#darkModeBtn").on("click", function () {
        const isDark = $("html").attr("data-bs-theme") === "dark";
        $("html").attr("data-bs-theme", isDark ? "light" : "dark");
        $(this).text(isDark ? "🌙 Dark Mode" : "☀️ Light Mode");
    });

    // --- INPUT: live search (plain JavaScript event listener)
    document.getElementById("searchInput").addEventListener("input", function () {
        filterRoutes();
    });

    // --- CLICK: area filter buttons
    $(".filter-btn").on("click", function () {
        $(".filter-btn").removeClass("active");
        $(this).addClass("active");
        currentArea = $(this).attr("data-area");
        filterRoutes();
    });

    // Cards are created by JavaScript, so we attach events to the container
    // (event delegation) - this works for cards added later too.

    // --- CLICK: select a route
    $("#routeContainer").on("click", ".select-btn", function () {
        const routeId = Number($(this).attr("data-id"));
        selectRoute(routeId);
    });

    // --- CLICK: show / hide timings (slideToggle effect)
    $("#routeContainer").on("click", ".toggle-timing", function () {
        const $button = $(this);
        $button.next(".timing-box").slideToggle(300);
        $button.text($button.text() === "Show Timings" ? "Hide Timings" : "Show Timings");
    });

    // --- MOUSEOVER / MOUSEOUT: highlight the card under the mouse
    $("#routeContainer").on("mouseover", ".route-card", function () {
        $(this).addClass("hovered");
    });
    $("#routeContainer").on("mouseout", ".route-card", function () {
        $(this).removeClass("hovered");
    });

    // --- CHANGE: AC checkbox updates the total live
    $("#acUpgrade").on("change", function () {
        updateTotal();
    });

    // --- CLICK: clear selection
    $("#clearBtn").on("click", function () {
        clearSelection();
    });

    // --- CLICK: close the pass alert (fadeOut effect)
    $("#closeAlertBtn").on("click", function () {
        $("#passAlert").fadeOut(400);
    });

    // --- INPUT: remove a field's error as soon as the student types in it
    $("#passForm input").on("input", function () {
        $(this).removeClass("is-invalid");
        $("#" + this.id + "Error").text("");
    });

    // --- SUBMIT: form validation (plain JavaScript)
    document.getElementById("passForm").addEventListener("submit", function (e) {
        e.preventDefault();      // stop the page from reloading
        clearErrors();

        const studentName = document.getElementById("studentName").value.trim();
        const studentEmail = document.getElementById("studentEmail").value.trim();
        const password = $('input[type="password"]').val();   // attribute selector
        let isValid = true;

        // Check 1: name must not be empty
        if (studentName === "") {
            showError("studentName", "Please enter your full name.");
            isValid = false;
        }

        // Check 2: email must not be empty and must be valid
        if (studentEmail === "") {
            showError("studentEmail", "Please enter your SMIU email.");
            isValid = false;
        } else if (!isValidEmail(studentEmail)) {
            showError("studentEmail", "Please enter a valid email, e.g. name@smiu.edu.pk");
            isValid = false;
        }

        // Check 3: password must be at least 6 characters
        if (password === "") {
            showError("studentPassword", "Please enter a password.");
            isValid = false;
        } else if (password.length < 6) {
            showError("studentPassword", "Password must be at least 6 characters.");
            isValid = false;
        }

        // Safety check: a route must still be selected
        if (selectedRoute === null) {
            showError("studentName", "Please select a route before confirming.");
            isValid = false;
        }

        // Stop here if anything is wrong
        if (!isValid) {
            return;
        }

        issuePass(studentName, studentEmail);
    });


    /* =====================================================
       13. START: show all routes when the page loads
       ===================================================== */
    displayRoutes(routes);
    updateSummary();

});
