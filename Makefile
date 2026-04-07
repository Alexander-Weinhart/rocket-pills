PREFIX ?= /usr/local
BINDIR ?= $(PREFIX)/bin
DATADIR ?= $(PREFIX)/share/rocket-pill-counter

APP = app.js
TRAY = tray-indicator.js
CSS = styles.css
RESOURCE_XML = com.rocket.PillCounter.gresource.xml
RESOURCE_BIN = com.rocket.PillCounter.gresource

.PHONY: all build check run install uninstall clean

all: build

build: $(RESOURCE_BIN)

$(RESOURCE_BIN): $(RESOURCE_XML) $(CSS)
	glib-compile-resources $(RESOURCE_XML) --target=$@ --sourcedir=. --internal

check:
	node --check $(APP)

run:
	gjs $(APP)

install:
	install -d $(DESTDIR)$(BINDIR)
	install -d $(DESTDIR)$(DATADIR)
	install -d $(DESTDIR)$(DATADIR)/assets/pills/svg-editable
	install -m 0755 $(APP) $(DESTDIR)$(BINDIR)/pill-counter
	install -m 0755 $(TRAY) $(DESTDIR)$(DATADIR)/tray-indicator.js
	install -m 0644 $(CSS) $(RESOURCE_XML) README.md $(DESTDIR)$(DATADIR)
	install -m 0644 assets/pills/svg-editable/*.svg assets/pills/svg-editable/README.md $(DESTDIR)$(DATADIR)/assets/pills/svg-editable

uninstall:
	rm -f $(DESTDIR)$(BINDIR)/pill-counter
	rm -f $(DESTDIR)$(DATADIR)/tray-indicator.js
	rm -f $(DESTDIR)$(DATADIR)/styles.css
	rm -f $(DESTDIR)$(DATADIR)/com.rocket.PillCounter.gresource.xml
	rm -f $(DESTDIR)$(DATADIR)/README.md
	rm -f $(DESTDIR)$(DATADIR)/assets/pills/svg-editable/*.svg
	rm -f $(DESTDIR)$(DATADIR)/assets/pills/svg-editable/README.md

clean:
	rm -f $(RESOURCE_BIN)
