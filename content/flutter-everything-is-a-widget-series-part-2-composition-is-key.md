---
title: "Flutter: Everything is a Widget Series - Part 2: Composition is Key."
date: 2019-08-11
type: article
summary: "An introductory series to Flutter and some basic widgets. Part 2 shows how Flutter UIs are built by composing widgets into a tree."
tags: [flutter, android, beginner, mobile, ios]
---

_Part 2 of the **Flutter: Everything is a Widget** series. One of the main themes that quickly jumps out at you while using Flutter is that everything is a widget. This series aims to help beginners understand this simple yet powerful concept and introduce them to the basic widgets in Flutter. To help on this journey, I built a Twitter mobile clone app using only the built-in widgets that come with Flutter. You can find the code at [github.com/topeomot2/twitter-ui-app](https://github.com/topeomot2/twitter-ui-app)._

Every Flutter app starts from a call to `main()`, which calls `runApp()`. `runApp()` simply sets up the root widget of the application. From there onwards we are building a tree of widgets, with the root widget as the origin.

> _In Flutter, widgets are the building blocks for other widgets and for the UI._

The technique used for this is **composition**. You use widgets to compose other widgets, and your UI (which can be seen as one giant widget) is composed of widgets too. We will use two examples to illustrate this.

## Twitter mobile clone app widget tree

Below is a section of the widget tree for the Twitter mobile clone app.

![A section of the widget tree for the Twitter mobile clone app](https://cdn-images-1.medium.com/max/1600/1*QRC0NRVmMrDZxWORfEh8pw.jpeg)

Note the following:

- `MyApp` is the root widget. It is loaded by the call to `runApp()` in the `main` function.

```dart
void main() => runApp(MyApp());

class MyApp extends StatelessWidget {
  // This widget is the root of your application.
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Twitter UI',
      theme: new ThemeData(
        primaryColor: DarkModeBg,
      ),
      home: TwitterHomePage(),
    );
  }
}
```

- Widgets are not only for content; they are also for structure. Examples of such widgets are `Column`, `Row`, `Padding`, `SizedBox` and so on. Everything in Flutter development is a widget, even things that contain no content like text or images. This extends to things like color, alignment and more.

- Widgets of a particular type can be reused as many times as required.

As I said, we will go through all these widgets in this series.

## RaisedButton widget

`RaisedButton` is one of the built-in button widgets that come with Flutter in the Material library. Below is the constructor code for a `RaisedButton`.

```dart
const RaisedButton({
  Key key,
  @required VoidCallback onPressed,
  ValueChanged<bool> onHighlightChanged,
  ButtonTextTheme textTheme,
  Color textColor,
  Color disabledTextColor,
  Color color,
  Color disabledColor,
  Color highlightColor,
  Color splashColor,
  Brightness colorBrightness,
  double elevation,
  double highlightElevation,
  double disabledElevation,
  EdgeInsetsGeometry padding,
  ShapeBorder shape,
  Clip clipBehavior = Clip.none,
  MaterialTapTargetSize materialTapTargetSize,
  Duration animationDuration,
  Widget child,
}) : assert(elevation == null || elevation >= 0.0),
     assert(highlightElevation == null || highlightElevation >= 0.0),
     assert(disabledElevation == null || disabledElevation >= 0.0),
     super(
       key: key,
       onPressed: onPressed,
       onHighlightChanged: onHighlightChanged,
       textTheme: textTheme,
       textColor: textColor,
       disabledTextColor: disabledTextColor,
       color: color,
       disabledColor: disabledColor,
       highlightColor: highlightColor,
       splashColor: splashColor,
       colorBrightness: colorBrightness,
       elevation: elevation,
       highlightElevation: highlightElevation,
       disabledElevation: disabledElevation,
       padding: padding,
       shape: shape,
       clipBehavior: clipBehavior,
       materialTapTargetSize: materialTapTargetSize,
       animationDuration: animationDuration,
       child: child,
     );
```

- Note the `textTheme` parameter of type `ButtonTextTheme`. Button text themes are managed through the `ButtonTheme` widget, which itself extends an `InheritedWidget`.

- The `child` parameter is of type `Widget`, which means we can pass a widget to this widget. Usually a widget has a parameter called either `child` or `children`, depending on the widget. `Column` and `Row` have a `children` parameter, while `Container` has a `child` parameter.

- This principle of widget properties containing other widgets is used throughout Flutter.

## For Android developers

If you are an Android developer using Java or Kotlin, this composition approach leads to a lot of layers in your UI hierarchy, which is frowned upon in those languages. When developing with Java or Kotlin and the Android SDK, we aim for a shallow hierarchy, because the more layers in your UI hierarchy, the slower the app becomes.

Flutter does not suffer from this limitation. How does Flutter manage it?

Flutter has a layout algorithm that builds the UI from the widget tree with sublinear performance. The worst case is linear, O(N), during the initial layout, and sublinear (less than O(N)) for subsequent UI updates, where N is the number of widgets.

The sublinear layout algorithm, combined with other factors, means you should not be scared of composing widgets.

## Composition is key

As you aim to become a better Flutter developer, keep in mind that widgets are the building blocks, and composition is the technique for creating a building from the blocks.
