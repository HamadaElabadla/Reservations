document.addEventListener('DOMContentLoaded', function () {
    // Configuration
    const startHour = 7;
    const endHour = 22;
    const totalMinutes = (endHour - startHour) * 60;
    const containerHeight = 1500;
    const minutesPerPixel = totalMinutes / containerHeight;
    const markerInterval = 15;

    // Get data from window.calendarData
    const { employees, modelReservations, allDates, currentCulture } = window.calendarData;

    // Current date management
    let currentDate = new Date();
    if (allDates && Array.isArray(allDates) && allDates.length > 0) {
        currentDate = new Date(allDates[0]);
    }

    // Convert server data to client-friendly format
    function convertServerDataToClientFormat() {
        const clientReservations = {};
        if (modelReservations && typeof modelReservations === 'object') {
            Object.keys(modelReservations).forEach(timeSlot => {
                const reservationsForTimeSlot = modelReservations[timeSlot];
                if (Array.isArray(reservationsForTimeSlot)) {
                    reservationsForTimeSlot.forEach(reservation => {
                        if (reservation && reservation.reservationDate) {
                            const dateKey = new Date(reservation.reservationDate).toLocaleDateString('en-CA');
                            const reservationDateTime = new Date(reservation.reservationDate);
                            const timeKey = reservationDateTime.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false
                            });

                            if (!clientReservations[dateKey]) {
                                clientReservations[dateKey] = [];
                            }

                            var reservation = {
                                id: reservation.id,
                                employeeId: reservation.employee?.id || null,
                                customerId: reservation.invoice?.customer?.id || null,
                                customer: reservation.invoice?.customer?.name || 'Unspecified',
                                serviceId: reservation.service?.id || null,
                                service: reservation.service?.name || 'Unspecified',
                                startTime: timeKey,
                                duration: (reservation.service?.duration) || 15,
                                status: reservation.status || 'Unspecified',
                                reservationDate: reservation.reservationDate
                            };
                            //reservation.duration = reservation.duration + 3;
                            clientReservations[dateKey].push(reservation);
                        }
                    });
                }
            });
        }
        return clientReservations;
    }

    // Convert server employees data to client format
    function convertEmployeesData() {
        if (employees && Array.isArray(employees) && employees.length > 0) {
            return employees.map(emp => ({
                id: emp.id,
                name: emp.employeeName || 'Unspecified',
                specialization: emp.specialization || 'VariousServices'
            }));
        }
        return [];
    }

    // Initialize data from server
    const clientEmployees = convertEmployeesData();
    const clientReservations = convertServerDataToClientFormat();

    // Time utility functions
    function timeToMinutes(dateTime) {
        if (!dateTime) return 0;
        const hours = dateTime.getHours();
        const minutes = dateTime.getMinutes();
        return hours * 60 + minutes;
    }

    function minutesToTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    }

    function calculatePosition(reservationDate, duration) {
        const dateTime = new Date(reservationDate);
        const startMinutes = timeToMinutes(dateTime) + (100 * minutesPerPixel);
        const workDayStart = startHour * 60;
        const relativeStart = Math.max(0, startMinutes - workDayStart);
        const top = (relativeStart / totalMinutes) * containerHeight;
        const height = (duration / totalMinutes) * containerHeight;
        return { top: Math.max(0, top), height:  height };
    }

    function formatDate(date) {
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        const locale = currentCulture === 'ar' ? 'ar-EG' : 'en-US';
        const formatted = date.toLocaleDateString(locale, options);
        const today = new Date();
        if (date.toDateString() === today.toDateString()) {
            return formatted + '<span class="today-indicator">Today</span>';
        }
        return formatted;
    }

    function formatDateKey(date) {
        return date.toLocaleDateString('en-CA');
    }

    function createTimeAxis() {
        const timeAxis = document.getElementById('timeAxis');
        timeAxis.innerHTML = '<div class="time-tooltip" id="timeTooltip"></div>';
        const minutesPerMarker = markerInterval;
        const totalMarkers = totalMinutes / minutesPerMarker;

        for (let i = 0; i <= totalMarkers; i++) {
            const minutes = i * minutesPerMarker;
            const relativeMinutes = minutes;
            const position = (relativeMinutes / totalMinutes) * containerHeight;
            const marker = document.createElement('div');
            const isHour = minutes % 60 === 0;
            marker.className = `time-marker ${isHour ? 'hour' : ''}`;
            marker.style.top = `${position}px`;
            marker.setAttribute('data-time', minutesToTime(startHour * 60 + minutes));
            timeAxis.appendChild(marker);
        }

        // Add hover event for time tooltip
        const tooltip = document.getElementById('timeTooltip');
        timeAxis.addEventListener('mousemove', (e) => {
            const rect = timeAxis.getBoundingClientRect();
            const y = e.clientY - rect.top;
            const minutes = Math.round(y * minutesPerPixel) + startHour * 60;
            tooltip.textContent = minutesToTime(minutes);
            tooltip.style.top = `${y}px`;
            tooltip.style.display = 'block';
        });

        timeAxis.addEventListener('mouseleave', () => {
            tooltip.style.display = 'none';
        });
    }

    function createGridLines() {
        const gridLines = document.getElementById('gridLines');
        gridLines.innerHTML = '';
        const minutesPerMarker = markerInterval;
        const totalMarkers = totalMinutes / minutesPerMarker;

        for (let i = 0; i <= totalMarkers; i++) {
            const minutes = i * minutesPerMarker;
            const relativeMinutes = minutes;
            const position = (relativeMinutes / totalMinutes) * containerHeight;
            const line = document.createElement('div');
            const isHour = minutes % 60 === 0;
            line.className = `grid-line ${isHour ? 'hour' : ''}`;
            line.style.top = `${position}px`;
            gridLines.appendChild(line);
        }
    }

    function createEmployeeColumns() {
        const employeesContainer = document.getElementById('employeesContainer');
        employeesContainer.innerHTML = '<div class="grid-lines" id="gridLines"></div>';
        const dateKey = formatDateKey(currentDate);
        const reservations = clientReservations[dateKey] || [];
        const employeesWithReservations = new Set(reservations.map(r => r.employeeId).filter(id => id));
        const filteredEmployees = clientEmployees.filter(emp => employeesWithReservations.has(emp.id));

        if (clientEmployees.length === 0) {
            const noData = document.createElement('div');
            noData.style.textAlign = 'center';
            noData.style.padding = '20px';
            noData.style.color = '#4a5568';
            noData.textContent = 'No Reservations';
            employeesContainer.appendChild(noData);
            return;
        }

        clientEmployees.forEach(employee => {
            const column = document.createElement('div');
            column.style.minWidth = "250px";
            column.className = 'employee-column';
            column.setAttribute('data-employee-id', employee.id);
            const header = document.createElement('div');
            header.className = 'employee-header';
            header.textContent = employee.name;
            column.appendChild(header);
            employeesContainer.appendChild(column);
        });
        createGridLines();
        updateReservations();
    }

    function updateReservations() {
        const dateKey = formatDateKey(currentDate);
        const reservations = clientReservations[dateKey] || [];
        document.querySelectorAll('.employee-column').forEach(column => {
            const employeeId = column.getAttribute('data-employee-id');
            column.querySelectorAll('.reservation-block').forEach(block => block.remove());
            const employeeReservations = reservations.filter(res => res.employeeId == employeeId);
            var preWidth = 0;
            var preHight = 0;
            employeeReservations.forEach((reservation, index) => {
               
                if (reservation.reservationDate && reservation.duration) {
                    const { top, height } = calculatePosition(reservation.reservationDate, reservation.duration);
                    if (top >= preHight) {
                        preWidth = 0; // Reset width if overlapping
                    }
                    const block = document.createElement('div');
                    block.className = `reservation-block ${getDurationClass(reservation.duration)}`;
                    block.style.top = `${top}px`;
                    block.style.height = `${height}px`;
                    if (preWidth > 0) {
                        block.style.right = `${preWidth + (8 * index)}px`; // Adjust right position based on index}`
                    } else {
                        block.style.right = `8 px`; // Adjust right position based on index}`
                    }
                    block.innerHTML = `
                        <div class="drag-marker"></div>
                        <div class="reservation-customer">${reservation.customer}</div>
                        <div class="reservation-service">${reservation.service}</div>
                        <div class="reservation-time">${new Date(reservation.reservationDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}</div>
                    `;
                    block.setAttribute('draggable', 'true');
                    block.setAttribute('data-reservation-id', reservation.id);
                    block.addEventListener('click', () => showReservationDetails(reservation));
                    block.addEventListener('dragstart', (e) => dragStart(e, reservation));
                    block.addEventListener('dragend', dragEnd);
                    column.appendChild(block);
                    preWidth += block.offsetWidth;
                    preHight = top + height; // Update previous height for next block
                }
            });
            column.addEventListener('dragover', dragOver);
            column.addEventListener('drop', (e) => drop(e, column));
        });
    }

    function getDurationClass(duration) {
        if (duration <= 15) return 'short';
        if (duration <= 60) return 'medium';
        return 'long';
    }

    function showReservationDetails(reservation) {
        document.getElementById('modalCustomer').textContent = reservation.customer || 'Unspecified';
        document.getElementById('modalEmployee').textContent = clientEmployees.find(emp => emp.id == reservation.employeeId)?.name || 'Unspecified';
        document.getElementById('modalDateTime').textContent = reservation.reservationDate ? new Date(reservation.reservationDate).toLocaleString(currentCulture === 'ar' ? 'ar-EG' : 'en-US') : 'Unspecified';
        document.getElementById('modalService').textContent = reservation.service || 'Unspecified';
        document.getElementById('modalDuration').textContent = reservation.duration ? `${reservation.duration} Minutes` : 'Unspecified';
        document.getElementById('modalStatus').textContent = reservation.status || 'Unspecified';
        document.getElementById('modalReservationId').textContent = reservation.id || 'Unspecified';
        document.getElementById('reservationModal').style.display = 'block';
    }

    // Define calendar object globally
    window.calendar = {
        changeDay: function (offset) {
            currentDate.setDate(currentDate.getDate() + offset);
            document.getElementById('currentDate').innerHTML = formatDate(currentDate);
            createEmployeeColumns();
            updateReservations();
        },
        closeModal: function () {
            document.getElementById('reservationModal').style.display = 'none';
            const modalBody = document.querySelector('.modal-body');
            modalBody.querySelectorAll('.confirmation-buttons').forEach(btn => btn.remove());

        }
    };

    // Initialize calendar
    document.getElementById('currentDate').innerHTML = formatDate(currentDate);
    createTimeAxis();
    createGridLines();
    createEmployeeColumns();

    document.addEventListener('keydown', function (e) {
        const activeElement = document.activeElement;
        const isInsideScrollableContainer = activeElement.closest('.scroll-x-container');

        if (e.key === 'ArrowLeft') {
            if (isInsideScrollableContainer) {
                // Scroll left inside the container
                isInsideScrollableContainer.scrollBy({ left: -50, behavior: 'instant' });
            } else {
                e.preventDefault();
                calendar.changeDay(1);
            }
        } else if (e.key === 'ArrowRight') {
            if (isInsideScrollableContainer) {
                // Scroll right inside the container
                isInsideScrollableContainer.scrollBy({ left: 50, behavior: 'instant' });
            } else {
                e.preventDefault();
                calendar.changeDay(-1);
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            calendar.closeModal();
        }
    });


    // Close modal when clicking outside
    window.onclick = function (event) {
        const modal = document.getElementById('reservationModal');
        if (event.target == modal) {
            calendar.closeModal();
        }
    };

    // PDF button click handler
    document.getElementById('btnpdf').addEventListener('click', function () {
        const reservationId = document.getElementById('modalReservationId').textContent;
        if (reservationId && reservationId !== 'Unspecified') {
            window.location.href = '/Admin/ServiceReservations/GenerateReportForReservation?id=' + encodeURIComponent(reservationId);
        }
    });









    let draggedReservation = null;

    function dragStart(e, reservation) {
        const block = e.target.closest('.reservation-block');
        const rect = block.getBoundingClientRect();
        const clickY = e.clientY - rect.top; // Mouse position relative to block's top
        const blockHeight = rect.height;
        const dragThreshold = blockHeight * 0.1; // Top 10% of block height
        if (clickY > dragThreshold) {
            e.preventDefault(); // Cancel drag if not clicking near top
            return;
        }
        draggedReservation = reservation;
        e.dataTransfer.setData('text/plain', reservation.id);
        e.target.classList.add('dragging');
    }

    function dragEnd(e) {
        e.target.classList.remove('dragging');
        draggedReservation = null;
    }

    function dragOver(e) {
        e.preventDefault();
    }


    function drop(e, column) {
        e.preventDefault();
        const employeeId = column.getAttribute('data-employee-id');
        const rect = column.getBoundingClientRect();
        const y = e.clientY - rect.top; // Mouse position relative to column top, representing block's top
        const workDayStart = startHour * 60;
        const relativeMinutes = (y / containerHeight) * totalMinutes; // Calculate minutes from block's top position
        const minutes = Math.round(relativeMinutes + workDayStart - (100 * minutesPerPixel)); // Adjust for offset
        const newTime = minutesToTime(minutes);
        const newReservationDate = new Date(currentDate);
        const [hours, mins] = newTime.split(':').map(Number);
        newReservationDate.setHours(hours, mins, 0, 0);

        // Update reservation data
        const updatedReservation = {
            ...draggedReservation,
            employeeId: employeeId,
            reservationDate: newReservationDate.toISOString(),
            startTime: newTime
        };

        // Show confirmation modal
        showConfirmationModal(updatedReservation, employeeId);
    }

    function showConfirmationModal(reservation, newEmployeeId) {
        const modal = document.getElementById('reservationModal');
        document.getElementById('modalCustomer').textContent = reservation.customer || 'Unspecified';
        document.getElementById('modalEmployee').textContent = clientEmployees.find(emp => emp.id == newEmployeeId)?.name || 'Unspecified';
        document.getElementById('modalDateTime').textContent = reservation.reservationDate ? new Date(reservation.reservationDate).toLocaleString(currentCulture === 'ar' ? 'ar-EG' : 'en-US') : 'Unspecified';
        document.getElementById('modalService').textContent = reservation.service || 'Unspecified';
        document.getElementById('modalDuration').textContent = reservation.duration ? `${reservation.duration} Minutes` : 'Unspecified';
        document.getElementById('modalStatus').textContent = reservation.status || 'Unspecified';
        document.getElementById('modalReservationId').textContent = reservation.id || 'Unspecified';

        // Add confirmation buttons
        const modalBody = document.querySelector('.modal-body');
        modalBody.querySelectorAll('.confirmation-buttons').forEach(btn => btn.remove());
        const buttonsDiv = document.createElement('div');
        buttonsDiv.className = 'confirmation-buttons';
        buttonsDiv.innerHTML = `
            <button id="confirmMove" class="btn btn-primary">Confirm</button>
            <button id="cancelMove" class="btn btn-secondary">Cancel</button>
        `;
        modalBody.appendChild(buttonsDiv);

        modal.style.display = 'block';

        // Handle confirm
        document.getElementById('confirmMove').addEventListener('click', () => {
            // Prepare update data
            const updatedData = {
                reservationId: reservation.id,
                newDate: reservation.reservationDate,
                newEmployeeId: newEmployeeId
            };

            // Send AJAX POST or PUT request
            fetch('/reservations/update', {
                method: 'POST', // or 'PUT' based on your API
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedData)
            })
                .then(response => response.json())
                .then(data => {
                    if (!data.success) {
                        throw new Error(data.message || "حدث خطأ أثناء التحديث");
                    }
                    // Update local data and UI
                    const dateKey = formatDateKey(currentDate);
                    if (!clientReservations[dateKey]) {
                        clientReservations[dateKey] = [];
                    }
                    const index = clientReservations[dateKey].findIndex(r => r.id === reservation.id);
                    if (index !== -1) {
                        clientReservations[dateKey][index] = reservation;
                    } else {
                        clientReservations[dateKey].push(reservation);
                    }
                    updateReservations();
                    calendar.closeModal();
                })
                .catch(error => {
                    const message = error.message || "حدث خطأ أثناء تحديث الحجز";
                    Swal.fire({
                        icon: 'error',
                        title: 'خطأ',
                        text: message,
                        confirmButtonText: 'حسنًا'
                    });
                });
        });

        // Handle cancel
        document.getElementById('cancelMove').addEventListener('click', () => {
            modal.style.display = 'none';
            const modalBody = document.querySelector('.modal-body');
            modalBody.querySelectorAll('.confirmation-buttons').forEach(btn => btn.remove());
        });
    }

});