import 'dart:convert';
import 'dart:io';

void main(List<String> args) {
  if (args.isEmpty) {
    print('Usage: axion_flutter generate <input.json> --output <output.dart>');
    exit(1);
  }

  final command = args[0];
  if (command == 'generate') {
    if (args.length < 3) {
      print('Usage: axion_flutter generate <input.json> --output <output.dart>');
      exit(1);
    }
    final inputPath = args[1];
    final outputFlagIndex = args.indexOf('--output');
    if (outputFlagIndex == -1 || outputFlagIndex + 1 >= args.length) {
      print('Missing --output flag');
      exit(1);
    }
    final outputPath = args[outputFlagIndex + 1];

    generate(inputPath, outputPath);
  } else {
    print('Unknown command: $command');
    exit(1);
  }
}

void generate(String inputPath, String outputPath) {
  final file = File(inputPath);
  if (!file.existsSync()) {
    print('Input file not found: $inputPath');
    exit(1);
  }

  final jsonString = file.readAsStringSync();
  final Map<String, dynamic> json = jsonDecode(jsonString);
  final List<dynamic> routes = json['routes'];

  final buffer = StringBuffer();
  buffer.writeln('// AUTO-GENERATED - DO NOT EDIT');
  buffer.writeln();
  buffer.writeln("import 'package:axion_flutter/axion_flutter.dart';");
  buffer.writeln();
  buffer.writeln('class AxionRoutes {');

  for (final route in routes) {
    final name = route['name'] as String;
    final path = route['path'] as String;
    final params = route['params'] as List<dynamic>;

    buffer.writeln('  static const $name = AxionRoute(');
    buffer.writeln("    name: '$name',");
    buffer.writeln("    path: '$path',");
    
    if (params.isNotEmpty) {
      buffer.writeln('    params: [');
      for (final param in params) {
        final pName = param['name'];
        final pType = param['type'];
        // Map string type to enum
        final enumType = 'AxionParamType.$pType'; 
        final isOptional = param['optional'] as bool? ?? false;
        buffer.writeln("      AxionParam(name: '$pName', type: $enumType, optional: $isOptional),");
      }
      buffer.writeln('    ],');
    } else {
      buffer.writeln('    params: [],');
    }

    buffer.writeln('  );');
    buffer.writeln();
  }

  buffer.writeln('}');
  
  File(outputPath).writeAsStringSync(buffer.toString());
  print('✅ Generated Dart routes to $outputPath');
}
