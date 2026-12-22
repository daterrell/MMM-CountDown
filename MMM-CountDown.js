/* MMM-CountDown V1.3 - see CHANGELOG.md */
class TimeDiff {
    static millisPerSecond = 1000;
    static millisPerMinute = TimeDiff.millisPerSecond * 60;
    static millisPerHour = TimeDiff.millisPerMinute * 60;

    diffHours;
    diffMinutes;
    diffSeconds;

    relMinutes;
    relSeconds;

    calendarDays;

    isPast;

    constructor(date) {
        this.setTarget(date);
    }

    setTarget(date) {
        this.target = moment(date);
        this.update();
    }

    update() {
        let now = moment();
        let timeDiff = Math.abs(this.target.diff(now));

        this.diffHours = Math.floor(timeDiff / TimeDiff.millisPerHour);
        this.diffMinutes = Math.floor(timeDiff / TimeDiff.millisPerMinute);
        this.diffSeconds = Math.floor(timeDiff / TimeDiff.millisPerSecond);

        this.relMinutes = Math.floor((timeDiff % TimeDiff.millisPerHour) / TimeDiff.millisPerMinute);
        this.relSeconds = Math.floor((timeDiff % TimeDiff.millisPerMinute) / TimeDiff.millisPerSecond);

        this.isPast = this.target.isBefore(now);

        // Calendar days: rolls over at local midnight, DST-safe
        this.calendarDays = Math.abs(
            this.target.clone().startOf('day').diff(now.clone().startOf('day'), 'days'));
    }
}

class TemplateData {
    timeDiff;
    isToTime;

    event;
    date;
    label;
    daysLabel;
    hidden = false;

    constructor(event, timeDiff, isToTime, daysLabel) {
        this.event = event;
        this.timeDiff = timeDiff;
        this.isToTime = isToTime;
        this.daysLabel = this.label = daysLabel;
    }

    update() {
        this.timeDiff.update();
        this.updateData();
    }

    updateData() {
        // calendarDays covers the 25-hour day when the clocks go back
        if (!this.timeDiff.isPast && (this.timeDiff.diffHours < 24 || this.timeDiff.calendarDays === 0)) {
            this.date = `T-${this.pad(this.timeDiff.diffHours, 2)}:${this.pad(this.timeDiff.relMinutes, 2)}:${this.pad(this.timeDiff.relSeconds, 2)}`;
            this.label = null;
        } else if (this.timeDiff.calendarDays >= 1) {
            this.date = this.timeDiff.calendarDays;
            this.label = this.daysLabel;
        } else {
            this.date = "TODAY!";
            this.label = null;
        }
    }

    pad(num, size) {
        num = num.toString();
        while (num.length < size) num = "0" + num;
        return num;
    }

    hide(value) {
        this.hidden = value;
    }
}

Module.register("MMM-CountDown", {
    defaults: {
        event: "Millenium:",
        date: "3000-01-01",
        daysLabel: "days ",
        allowNegative: false,
        toTime: false, // Whether the countdown is to a specific time
        isAnnual: false, // e.g. a birthday
        annualDaysDiff: 60,
    },

    templateData: null,

    timeDiff: null,

    getScripts: function () {
        return ["moment.js", "moment-timezone.js"];
    },

    getStyles: function () {
        return ["MMM-CountDown.css"];
    },

    getTemplate: function () {
        return "MMM-CountDown.njk"
    },

    getTemplateData: function () {
        this.templateData.update();
        return this.templateData;
    },

    start: function () {
        console.log("Starting up " + this.name);
        var updatedDate = this.getUpdatedDate();

        this.timeDiff = new TimeDiff(updatedDate);
        if (!this.timeDiff.target.isValid())
            Log.error(`${this.name}: invalid date "${this.config.date}"`);

        this.templateData = new TemplateData(this.config.event, this.timeDiff, this.config.toTime, this.config.daysLabel);
        this.update();

        const updateTimer = () => {
            this.update();

            var delay = 100;

            if (this.templateData.hidden || this.timeDiff.diffHours > 24) {
                // Wake just after the next whole minute, so midnight is not missed
                delay = 60000 - (moment().valueOf() % 60000) + 50;
            } else {
                delay = 1000 - moment().milliseconds() + 50;
            }

            setTimeout(updateTimer, delay);
        };

        setTimeout(updateTimer, 250);
    },

    update: function () {
        this.timeDiff.update();

        // Roll an annual event over to next year once its day has passed
        if (this.config.isAnnual && this.timeDiff.isPast && this.timeDiff.calendarDays >= 1)
            this.timeDiff.setTarget(this.getUpdatedDate());

        this.templateData.hide(this.shouldHide());
        this.updateDom();
    },

    shouldHide: function () {
        return !this.timeDiff.target.isValid() ||
            this.shouldNotShowYet() ||
            this.isPastEvent() ||
            this.isPastToTimeEvent();
    },

    shouldNotShowYet: function () {
        return this.config.isAnnual &&
            this.timeDiff.calendarDays > this.config.annualDaysDiff;
    },

    isPastEvent: function () {
        return this.config.allowNegative === false &&
            this.timeDiff.calendarDays >= 1 &&
            this.timeDiff.isPast;
    },

    isPastToTimeEvent: function () {
        return this.config.toTime &&
            this.config.allowNegative === false &&
            this.timeDiff.isPast;
    },

    getUpdatedDate() {
        if (!this.config.isAnnual) return this.config.date;

        var now = moment();
        var date = moment(this.config.date).year(now.year());

        // Re-derive from the configured date so Feb 29 survives leap years
        if (date.isBefore(now, 'day'))
            date = moment(this.config.date).year(now.year() + 1);

        return date;
    },

    disable: function () {
        this.notificationReceived = function () { };
        this.getTemplate = function () { };
        this.hide();
    }
});
